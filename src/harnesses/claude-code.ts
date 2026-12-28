import type { Harness, HarnessRequest, HarnessResult, TokenUsage } from "../core/contracts.ts";
import { SpendBenchError } from "../core/errors.ts";
import { agentEnv, count, requireModelName, requireVersion, runAgent } from "./process.ts";

/** First version that hides credential files from sandboxed commands. Every other flag and setting used here is older. */
const MIN_VERSION = [2, 1, 341] as const;

/** Existing sign-in variables. Claude Code may use them, but the commands it runs may not see them. */
const AUTH_ENV = ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "CLAUDE_CODE_OAUTH_TOKEN"];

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
  readonly limitsCost = true;
  private readonly bin: string;

  constructor(bin = "claude") {
    this.bin = bin;
  }

  async run(request: HarnessRequest): Promise<HarnessResult> {
    requireModelName(request.model);
    // Claude Code does not apply its read block to commands when the path contains glob characters.
    if (/[*?[\]{}]/.test(request.workspaceDir)) {
      throw new SpendBenchError(`Workspace path ${request.workspaceDir} contains characters the sandbox cannot protect`);
    }
    requireVersion("Claude Code", this.bin, MIN_VERSION, "claude update");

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
    const output = await runAgent({
      name: "Claude Code",
      bin: this.bin,
      args,
      cwd: request.workspaceDir,
      env: agentEnv(["CLAUDE_CONFIG_DIR", "ANTHROPIC_BASE_URL", ...AUTH_ENV]),
      prompt: request.prompt,
      timeoutMs: request.timeoutMs,
    });
    const result = parseResult(output.stdout, output.stderr, output.durationMs);
    return output.timedOut ? { ...result, status: "timed_out", error: "Time limit reached" } : result;
  }
}
