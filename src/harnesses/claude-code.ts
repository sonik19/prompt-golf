import { spawn, spawnSync } from "node:child_process";
import type { Harness, HarnessRequest, HarnessResult, TokenUsage } from "../core/contracts.ts";
import { ArenaError } from "../core/errors.ts";

/** First version that hides credential files from sandboxed commands. Every other flag and setting used here is older. */
const MIN_VERSION = [2, 1, 341] as const;

/** Existing sign-in variables. Claude Code may use them, but the commands it runs may not see them. */
const AUTH_ENV = ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN"];

/** Everything else in the user's environment is withheld, since it often holds unrelated secrets. */
const PASSED_ENV = [
  ...["HOME", "PATH", "USER", "LOGNAME", "SHELL", "TMPDIR", "LANG", "LC_ALL", "TERM"],
  ...["HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "NODE_EXTRA_CA_CERTS"],
  ...["CLAUDE_CONFIG_DIR", "ANTHROPIC_BASE_URL"],
  ...AUTH_ENV,
];

function settings(denyRead: string[]): string {
  return JSON.stringify({
    permissions: { blockReadsOutsideWorkingDirectories: true, blockWritesOutsideWorkingDirectories: true },
    sandbox: {
      enabled: true,
      failIfUnavailable: true,
      allowUnsandboxedCommands: false,
      autoAllowBashIfSandboxed: true,
      filesystem: { denyRead },
      network: { allowedDomains: [], strictAllowlist: true },
      credentials: { envVars: AUTH_ENV.map((name) => ({ name, mode: "deny" })) },
    },
  });
}

function requireSupportedVersion(bin: string): void {
  const { status, stdout, error } = spawnSync(bin, ["--version"], { encoding: "utf8", timeout: 15_000 });
  if (error || status !== 0) throw new ArenaError("Claude Code is not available. Run `arena doctor`.");
  const found = /^(\d+)\.(\d+)\.(\d+)/.exec(stdout)?.slice(1).map(Number);
  const difference = found?.map((part, i) => part - MIN_VERSION[i]!).find((d) => d !== 0) ?? 0;
  if (!found || difference < 0) {
    throw new ArenaError(
      `Claude Code ${MIN_VERSION.join(".")} or later is required for its sandbox protections (found ${stdout.trim() || "unknown"}). Run \`claude update\`.`,
    );
  }
}

const count = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;

/** Reads Claude Code's JSON output. Unexpected output counts as a failure, and missing metrics stay null. */
function parseResult(rawOutput: string, stderr: string, durationMs: number): HarnessResult {
  const result: HarnessResult = {
    status: "failed",
    models: [],
    tokens: { input: null, output: null, cacheRead: null, cacheWrite: null },
    estimatedCostUsd: null,
    agentTurns: null,
    durationMs,
    rawOutput,
  };

  let data: any;
  try {
    data = JSON.parse(rawOutput);
  } catch {
    return { ...result, error: stderr.trim() || rawOutput.trim() || "Claude Code returned no output" };
  }
  if (data?.type !== "result") return { ...result, error: "Claude Code returned an unexpected JSON shape" };

  if (data.is_error === false && data.subtype === "success") result.status = "completed";
  else result.error = String(data.result || data.errors?.join("; ") || data.subtype || "unknown error");
  result.agentTurns = count(data.num_turns);

  // `modelUsage` rather than `usage`, which leaves out some requests.
  const models = Object.entries<any>(data.modelUsage ?? {});
  const total = (key: string): number | null => {
    const values = models.map(([, usage]) => count(usage?.[key]));
    return values.length === 0 || values.includes(null) ? null : values.reduce<number>((sum, v) => sum + v!, 0);
  };
  const tokens: TokenUsage = {
    input: total("inputTokens"),
    output: total("outputTokens"),
    cacheRead: total("cacheReadInputTokens"),
    cacheWrite: total("cacheCreationInputTokens"),
  };
  result.models = models.map(([name]) => name);

  // After a crash Claude Code can report zeros in place of the real usage, so an all-zero failure is unknown.
  if (result.status === "failed" && Object.values(tokens).every((n) => !n)) return result;
  result.tokens = tokens;
  // An "unknown" basis means no price table matched the model, so the figure is meaningless.
  if (!models.some(([, usage]) => usage?.costBasis === "unknown")) result.estimatedCostUsd = count(data.total_cost_usd);
  return result;
}

export class ClaudeCodeHarness implements Harness {
  readonly id = "claude-code";
  readonly providers = ["anthropic"];
  private readonly bin: string;

  constructor(bin = "claude") {
    this.bin = bin;
  }

  async run(request: HarnessRequest): Promise<HarnessResult> {
    if (!/^[\w][\w.:/@[\]-]*$/.test(request.model)) throw new ArenaError(`Invalid model name "${request.model}"`);
    // Claude Code does not apply its read block to commands when the path contains glob characters.
    if (/[*?[\]{}]/.test(request.workspaceDir)) {
      throw new ArenaError(`Workspace path ${request.workspaceDir} contains characters the sandbox cannot protect`);
    }
    requireSupportedVersion(this.bin);

    const args = [
      "--print",
      "--output-format", "json",
      "--model", request.model,
      "--restricted",
      "--tools", "Read,Edit,Write,Bash",
      "--permission-mode", "acceptEdits",
      "--permission-prompts", "none",
      "--settings", settings(request.denyRead),
      "--strict-mcp-config",
      "--disable-slash-commands",
      "--no-session-persistence",
      ...(request.effort ? ["--effort", request.effort] : []),
      ...(request.maxCostUsd ? ["--max-budget-usd", String(request.maxCostUsd)] : []),
    ];
    const env = Object.fromEntries(PASSED_ENV.flatMap((k) => (process.env[k] ? [[k, process.env[k]]] : [])));

    return new Promise((resolve, reject) => {
      const started = Date.now();
      const child = spawn(this.bin, args, { cwd: request.workspaceDir, env });
      let stdout = "";
      let stderr = "";
      let timedOut = false;
      // SIGINT comes first because Claude Code then still reports its metrics, which it does not after SIGTERM.
      const timers = (["SIGINT", "SIGTERM", "SIGKILL"] as const).map((signal, i) =>
        setTimeout(() => {
          timedOut = true;
          child.kill(signal);
        }, request.timeoutMs + i * 5_000),
      );
      const clearTimers = () => timers.forEach((timer) => clearTimeout(timer));

      child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
      child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
      child.on("error", (error) => {
        clearTimers();
        reject(new ArenaError(`Could not start Claude Code: ${error.message}`));
      });
      child.on("close", () => {
        clearTimers();
        const result = parseResult(stdout, stderr, Date.now() - started);
        resolve(timedOut ? { ...result, status: "timed_out", error: "Time limit reached" } : result);
      });
      // Sent over stdin so the prompt never appears in the process list. The child may exit before reading it.
      child.stdin.on("error", () => {});
      child.stdin.end(request.prompt);
    });
  }
}
