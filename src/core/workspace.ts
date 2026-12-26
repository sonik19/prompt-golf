import { copyFileSync, mkdirSync, mkdtempSync, realpathSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Challenge } from "./challenges.ts";
import type { Attempt } from "./contracts.ts";

/** Under home rather than the system temp folder, because the sandbox hides home, and so earlier runs, from the agent. */
export const RUNS_DIR = join(homedir(), ".arena", "runs");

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

/** Saves `run.json`, and the provider's untouched output as `raw-result.json` if there was any. */
export function saveAttempt(runDir: string, attempt: Attempt): void {
  const { rawOutput, ...run } = attempt.run;
  writeFileSync(join(runDir, "run.json"), `${JSON.stringify({ ...attempt, run }, null, 2)}\n`);
  if (rawOutput) writeFileSync(join(runDir, "raw-result.json"), rawOutput);
}
