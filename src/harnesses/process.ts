import { spawn, spawnSync } from "node:child_process";
import { SpendBenchError } from "../core/errors.ts";

/** What every agent tool needs to start. Harnesses add their own settings and sign-in variables. */
const BASE_ENV = [
  ...["HOME", "PATH", "USER", "LOGNAME", "SHELL", "TMPDIR", "LANG", "LC_ALL", "TERM"],
  ...["HTTP_PROXY", "HTTPS_PROXY", "NO_PROXY", "NODE_EXTRA_CA_CERTS"],
];

/** Everything else in the user's environment is withheld, since it often holds unrelated secrets. */
export function agentEnv(extra: string[]): Record<string, string> {
  return Object.fromEntries([...BASE_ENV, ...extra].flatMap((k) => (process.env[k] ? [[k, process.env[k]]] : [])));
}

export function requireModelName(model: string): void {
  if (!/^[\w][\w.:/@[\]-]*$/.test(model)) throw new SpendBenchError(`Invalid model name "${model}"`);
}

export function requireVersion(name: string, bin: string, min: readonly [number, number, number], update: string): void {
  const { status, stdout, error } = spawnSync(bin, ["--version"], { encoding: "utf8", timeout: 15_000 });
  if (error || status !== 0) throw new SpendBenchError(`${name} is not available. Run \`spendbench doctor\`.`);
  const found = /\b(\d+)\.(\d+)\.(\d+)/.exec(stdout)?.slice(1).map(Number);
  const difference = found?.map((part, i) => part - min[i]!).find((d) => d !== 0) ?? 0;
  if (!found || difference < 0) {
    throw new SpendBenchError(
      `${name} ${min.join(".")} or later is required for its sandbox protections (found ${stdout.trim() || "unknown"}). Run \`${update}\`.`,
    );
  }
}

export interface AgentProcess {
  name: string;
  bin: string;
  args: string[];
  cwd: string;
  env: Record<string, string>;
  prompt: string;
  timeoutMs: number;
}

export interface AgentOutput {
  stdout: string;
  stderr: string;
  durationMs: number;
  timedOut: boolean;
}

/** Runs an agent tool to its end or the time limit. */
export function runAgent({ name, bin, args, cwd, env, prompt, timeoutMs }: AgentProcess): Promise<AgentOutput> {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const child = spawn(bin, args, { cwd, env });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    // SIGINT comes first because Claude Code then still reports its metrics, which it does not after SIGTERM.
    const timers = (["SIGINT", "SIGTERM", "SIGKILL"] as const).map((signal, i) =>
      setTimeout(() => {
        timedOut = true;
        child.kill(signal);
      }, timeoutMs + i * 5_000),
    );
    const clearTimers = () => timers.forEach((timer) => clearTimeout(timer));

    child.stdout.setEncoding("utf8").on("data", (chunk) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk) => (stderr += chunk));
    child.on("error", (error) => {
      clearTimers();
      reject(new SpendBenchError(`Could not start ${name}: ${error.message}`));
    });
    child.on("close", () => {
      clearTimers();
      resolve({ stdout, stderr, durationMs: Date.now() - started, timedOut });
    });
    // Sent over stdin so the prompt never appears in the process list. The child may exit before reading it.
    child.stdin.on("error", () => {});
    child.stdin.end(prompt);
  });
}

/** A metric as reported, or null if it is missing or makes no sense. */
export const count = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
