import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import type { Harness, HarnessRequest, HarnessResult } from "../core/contracts.ts";
import { SpendBenchError } from "../core/errors.ts";
import { estimateCost, PRICED_CONTEXT } from "./openai-prices.ts";
import { agentEnv, count, requireModelName, requireVersion, runAgent } from "./process.ts";

/** The version these settings were tested with. Its permission profiles are a beta feature, so older ones are refused. */
const MIN_VERSION = [0, 179, 0] as const;

/** Existing sign-in variable. Codex may use it, but the commands it runs may not see it. */
const AUTH_ENV = ["CODEX_API_KEY"];

/**
 * Codex's own output never names the model, but its log of the messages it receives does, on stderr. Errors stay on, as
 * they are by default. The log is not a stable interface: if it changes, the model is just not reported.
 */
const LOG_FILTER = "error,tungstenite::protocol=trace,tungstenite::protocol::frame=off";
const LOG_LINE = /^\S+ TRACE tungstenite::protocol: (?:Received message (.*))?/;

/** Features that reach beyond the workspace, or add personal content to the prompt. */
const DISABLED_FEATURES = [
  ...["apps", "plugins", "remote_plugin", "hooks", "memories", "goals", "tool_suggest", "shell_snapshot"],
  ...["image_generation", "browser_use", "browser_use_external", "computer_use", "in_app_browser"],
];

const PROFILE = "spendbench";
const toml = (value: string) => JSON.stringify(value);
const config = (settings: string[]) => settings.flatMap((setting) => ["-c", setting]);

/** Commands and file edits may use system tools, the workspace and a private temp folder, and have no network. */
function permissions(tempDir: string, denyRead: string[]): string[] {
  const rules = [
    `":minimal"="read"`,
    `":slash_tmp"="deny"`,
    ...denyRead.map((path) => `${toml(path)}="deny"`),
    `${toml(tempDir)}="write"`,
    `":workspace_roots"={"."="write"}`,
  ];
  return config([
    `default_permissions=${toml(PROFILE)}`,
    `permissions.${PROFILE}.network.enabled=false`,
    `permissions.${PROFILE}.filesystem={${rules.join(",")}}`,
  ]);
}

/** The real file behind `codex`. Codex starts its file editor from this path, and the sandbox cannot follow a link in home. */
function locate(bin: string): string {
  const candidates = bin.includes("/") ? [bin] : (process.env.PATH ?? "").split(delimiter).map((dir) => join(dir || ".", bin));
  const found = candidates.find((path) => existsSync(path));
  if (!found) throw new SpendBenchError("Codex is not available. Run `spendbench doctor`.");
  return realpathSync(found);
}

/** Codex adds these to every prompt, whatever its settings, so a run with one would not measure the user's prompt. */
function refusePersonalInstructions(): void {
  const home = process.env.CODEX_HOME || join(homedir(), ".codex");
  for (const name of ["AGENTS.override.md", "AGENTS.md"]) {
    const file = join(home, name);
    if (existsSync(file) && readFileSync(file, "utf8").trim()) {
      throw new SpendBenchError(`Codex would add your personal instructions in ${file} to the prompt. Rename that file while you use SpendBench.`);
    }
  }
}

/** Splits stderr into the models OpenAI says answered, and what Codex would have printed without the log. */
function readLog(stderr: string): { models: string[]; messages: string } {
  const models = new Set<string>();
  const messages: string[] = [];
  for (const line of stderr.split("\n")) {
    const entry = LOG_LINE.exec(line);
    if (!entry) {
      messages.push(line);
      continue;
    }
    try {
      const event = JSON.parse(entry[1] ?? "");
      // Sent when a response starts and when it ends, so a run that is stopped early still has its model.
      if (event?.type !== "response.created" && event?.type !== "response.completed") continue;
      const model = event.response?.model;
      if (typeof model === "string" && model) models.add(model);
    } catch {
      // Not a JSON message.
    }
  }
  return { models: [...models], messages: messages.join("\n").trim() };
}

/** Reads Codex's JSON Lines output. Unexpected output counts as a failure, and missing metrics stay null. */
function parseEvents(rawOutput: string, stderr: string, model: string, durationMs: number): HarnessResult {
  const events = rawOutput.split("\n").flatMap((line): any[] => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
  const last = (type: string) => events.findLast((event) => event?.type === type);
  const done = last("turn.completed");
  const failure = last("turn.failed");
  const completed = Boolean(done) && !failure;

  // Codex counts cached tokens as input too. They are taken out so that "input" means the same for every harness.
  const input = count(done?.usage?.input_tokens);
  const cacheRead = count(done?.usage?.cached_input_tokens);
  const cacheWrite = count(done?.usage?.cache_write_input_tokens);
  const tokens = {
    input: input === null || cacheRead === null || cacheWrite === null ? null : count(input - cacheRead - cacheWrite),
    output: count(done?.usage?.output_tokens),
    cacheRead,
    cacheWrite,
  };
  const { models, messages } = readLog(stderr);
  const error = failure?.error?.message ?? last("error")?.message ?? (messages || "Codex returned no result");
  return {
    status: completed ? "completed" : "failed",
    models,
    // Codex does not report its number of round trips.
    agentTurns: null,
    tokens,
    estimatedCostUsd: estimateCost(model, tokens),
    durationMs,
    rawOutput,
    ...(completed ? {} : { error: String(error) }),
  };
}

export class CodexHarness implements Harness {
  readonly id = "codex";
  readonly providers = ["openai"];
  readonly limitsCost = false;
  private readonly bin: string;

  constructor(bin = "codex") {
    this.bin = bin;
  }

  async run(request: HarnessRequest): Promise<HarnessResult> {
    requireModelName(request.model);
    const bin = locate(this.bin);
    requireVersion("Codex", bin, MIN_VERSION, "codex update");
    refusePersonalInstructions();

    // Next to the workspace, so it is as hidden from other runs as the workspace is.
    const privateDir = mkdtempSync(join(dirname(request.workspaceDir), "codex-"));
    try {
      const tempDir = join(privateDir, "tmp");
      mkdirSync(tempDir);
      const sandbox = permissions(tempDir, request.denyRead);
      this.checkSandbox(bin, sandbox, privateDir, request);

      const args = [
        "exec",
        "--json",
        "--model", request.model,
        "--ephemeral",
        "--skip-git-repo-check",
        "--ignore-user-config",
        "--ignore-rules",
        "--strict-config",
        "--no-subagents",
        "--color", "never",
        ...sandbox,
        ...DISABLED_FEATURES.flatMap((feature) => ["--disable", feature]),
        ...config([
          `approval_policy="never"`,
          `web_search="disabled"`,
          "project_doc_max_bytes=0",
          "skills.bundled.enabled=false",
          "skills.include_instructions=false",
          `shell_environment_policy.exclude=${JSON.stringify([...AUTH_ENV, "RUST_LOG"])}`,
          `model_context_window=${PRICED_CONTEXT}`,
          ...(request.effort ? [`model_reasoning_effort=${toml(request.effort)}`] : []),
        ]),
        "-",
      ];
      const output = await runAgent({
        name: "Codex",
        bin,
        args,
        cwd: request.workspaceDir,
        // zsh, which Codex may use for commands, keeps its temp files at TMPPREFIX rather than in TMPDIR.
        env: { ...agentEnv(["CODEX_HOME", ...AUTH_ENV]), TMPDIR: tempDir, TMPPREFIX: join(tempDir, "zsh"), RUST_LOG: LOG_FILTER },
        prompt: request.prompt,
        timeoutMs: request.timeoutMs,
      });
      const result = parseEvents(output.stdout, output.stderr, request.model, output.durationMs);
      return output.timedOut ? { ...result, status: "timed_out", error: "Time limit reached" } : result;
    } finally {
      rmSync(privateDir, { recursive: true, force: true });
    }
  }

  /** Tries the sandbox, without a model, because Codex would run with weaker rules if other settings replaced these. */
  private checkSandbox(bin: string, sandbox: string[], privateDir: string, { workspaceDir, denyRead }: HarnessRequest): void {
    const secret = join(privateDir, "secret");
    const allowed = join(privateDir, "tmp", "allowed");
    writeFileSync(secret, "");
    writeFileSync(allowed, "");
    // An empty settings folder, since the run ignores the user's own settings too.
    const codexHome = join(privateDir, "home");
    mkdirSync(codexHome);
    const env = { ...agentEnv([]), CODEX_HOME: codexHome };
    const succeeds = (...command: string[]) =>
      spawnSync(bin, ["sandbox", ...sandbox, "--", ...command], { cwd: workspaceDir, env, stdio: "ignore", timeout: 15_000 }).status === 0;

    if (!succeeds("/bin/cat", allowed)) throw new SpendBenchError("Codex could not start its sandbox, so nothing was run.");
    if (succeeds("/bin/cat", secret) || denyRead.some((path) => succeeds("/bin/ls", path))) {
      throw new SpendBenchError("Codex's sandbox does not hide files outside the workspace, so nothing was run.");
    }
  }
}
