import { publicChallenges, type PublicChallenge } from "../core/challenges.ts";
import type { ResultStore, SavedAttempt } from "../core/contracts.ts";
import { listAttempts, readRawResult, RUNS_DIR } from "../core/workspace.ts";

/** Challenges in a folder, and the runs on this computer. Each run already saves its own files there. */
export class LocalStore implements ResultStore {
  private readonly root: string;
  private readonly runsDir: string;

  constructor(root: string, runsDir = RUNS_DIR) {
    this.root = root;
    this.runsDir = runsDir;
  }

  async challenges(): Promise<PublicChallenge[]> {
    return publicChallenges(this.root);
  }

  async save(): Promise<void> {}

  async list(): Promise<{ attempts: SavedAttempt[]; unreadable: number }> {
    return listAttempts(this.runsDir);
  }

  async rawResult(id: string): Promise<string | null> {
    return readRawResult(id, this.runsDir);
  }
}
