import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Challenge } from "./challenges.ts";
import type { Attempt, SavedAttempt } from "./contracts.ts";
import { SpendBenchError } from "./errors.ts";

/** Under home rather than the system temp folder, because the sandbox hides home, and so earlier runs, from the agent. */
export const RUNS_DIR = join(homedir(), ".spendbench", "runs");

export interface RunFolder {
  /** Holds the records of the run, out of the agent's reach. */
  runDir: string;
  /** The agent's working directory, inside `runDir`. */
  workspaceDir: string;
}

/** Creates a fresh run folder whose workspace holds only the task description and the starter file. */
export function createRunFolder(challenge: Challenge, runsDir = RUNS_DIR): RunFolder {
  mkdirSync(runsDir, { recursive: true, mode: 0o700 });
  const runDir = realpathSync(mkdtempSync(join(runsDir, `${challenge.id}-`)));
  const workspaceDir = join(runDir, "workspace");
  mkdirSync(workspaceDir);
  for (const file of [challenge.description, challenge.entrypoint]) {
    copyFileSync(join(challenge.dir, file), join(workspaceDir, file));
  }
  return { runDir, workspaceDir };
}

/** Saves `run.json`, and the harness's untouched output as `raw-result.json` if there was any. */
export function saveAttempt(runDir: string, attempt: Attempt): void {
  const { rawOutput, ...run } = attempt.run;
  writeFileSync(join(runDir, "run.json"), `${JSON.stringify({ ...attempt, run }, null, 2)}\n`);
  if (rawOutput) writeFileSync(join(runDir, "raw-result.json"), rawOutput);
}

/** Early runs recorded only `providerId`, which held the harness. All of them used Anthropic's models. */
function origin(saved: { provider?: string; harness?: string; providerId?: string }) {
  return { provider: saved.provider ?? "anthropic", harness: saved.harness ?? saved.providerId ?? "unknown" };
}

/** Reads one run folder back in full. */
export function loadAttempt(runDir: string): Attempt {
  try {
    const saved = JSON.parse(readFileSync(join(runDir, "run.json"), "utf8"));
    const raw = join(runDir, "raw-result.json");
    return { ...saved, ...origin(saved), run: { ...saved.run, rawOutput: existsSync(raw) ? readFileSync(raw, "utf8") : "" } };
  } catch (error) {
    throw new SpendBenchError(`Cannot read a run from ${runDir}: ${(error as Error).message}`);
  }
}

/** Reads every saved run, newest first. Folders without a readable `run.json`, such as a run in progress, are counted. */
export function listAttempts(runsDir = RUNS_DIR): { attempts: SavedAttempt[]; unreadable: number } {
  const attempts: SavedAttempt[] = [];
  let unreadable = 0;
  if (!existsSync(runsDir)) return { attempts, unreadable };
  for (const entry of readdirSync(runsDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const runDir = join(runsDir, entry.name);
    try {
      const saved = JSON.parse(readFileSync(join(runDir, "run.json"), "utf8"));
      if (saved.id !== entry.name || !saved.run?.tokens || typeof saved.createdAt !== "string") throw new Error("not a run");
      attempts.push({ ...saved, ...origin(saved), hasRawResult: existsSync(join(runDir, "raw-result.json")) });
    } catch {
      unreadable++;
    }
  }
  attempts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { attempts, unreadable };
}

/** The harness's untouched output, or null if there is none. */
export function readRawResult(id: string, runsDir = RUNS_DIR): string | null {
  const file = join(runsDir, id, "raw-result.json");
  return /^[A-Za-z0-9-]+$/.test(id) && existsSync(file) ? readFileSync(file, "utf8") : null;
}
