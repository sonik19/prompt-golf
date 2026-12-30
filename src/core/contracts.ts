// The three seams of the system. Implementations arrive in later stages; see docs/architecture.md.
import type { Challenge, PublicChallenge } from "./challenges.ts";

export interface HarnessRequest {
  /** Disposable directory holding only the challenge's public files. */
  workspaceDir: string;
  /** Paths the agent must never read, such as the grading tests. */
  denyRead: string[];
  prompt: string;
  model: string;
  effort?: string;
  timeoutMs: number;
  /** Only given to a harness that has `limitsCost`. */
  maxCostUsd?: number;
}

/** Null always means "not reported", never zero. */
export interface TokenUsage {
  input: number | null;
  output: number | null;
  cacheRead: number | null;
  cacheWrite: number | null;
}

export interface HarnessResult {
  status: "completed" | "failed" | "timed_out";
  /** Models the harness reports having used. Empty means not reported. */
  models: string[];
  /** Totals across all models. */
  tokens: TokenUsage;
  /** What the tokens would cost at API prices. An estimate, not a charge. Null means not reported. */
  estimatedCostUsd: number | null;
  /** Internal model round trips, not user prompts. Null means not reported. */
  agentTurns: number | null;
  /** Wall-clock time measured by SpendBench. */
  durationMs: number;
  /** The harness's output, byte for byte. Empty if it printed nothing. */
  rawOutput: string;
  error?: string;
}

/**
 * Runs one prompt in a fresh session that edits files in the workspace.
 * Throws SpendBenchError, without starting a session, if it cannot isolate the agent.
 */
export interface Harness {
  readonly id: string;
  /** Services whose models it can run, such as "anthropic". */
  readonly providers: readonly string[];
  /** Whether it can stop at `maxCostUsd`. */
  readonly limitsCost: boolean;
  run(request: HarnessRequest): Promise<HarnessResult>;
}

export interface TestFailure {
  test: string;
  message: string;
}

export interface GradeResult {
  /**
   * "graded" and "timed_out" are the solution's own result. "error" means the grading setup broke, so the attempt
   * has no score.
   */
  status: "graded" | "timed_out" | "error";
  /** Null when status is "error". Tests that never ran count as not passed. */
  passed: number | null;
  /** Always the challenge's testCount, so a solution that fails to import scores 0 / total. */
  total: number;
  /** May reveal the grading tests, so it must never be shown to an agent. */
  failures: TestFailure[];
  /** What broke, when status is "error". */
  error?: string;
}

/** Scores an untrusted solution in isolation. */
export interface Grader {
  /** Gets ready to grade. Throws InfrastructureError if it cannot. */
  prepare(): Promise<void>;
  /** Grades solution source code. Null means the agent left no solution file. Never throws for a bad solution. */
  grade(challenge: Challenge, solution: string | null): Promise<GradeResult>;
}

export interface Attempt {
  id: string;
  createdAt: string;
  challengeId: string;
  challengeVersion: number;
  mode: "one-shot";
  /** The service whose model was used, such as "anthropic". */
  provider: string;
  /** The agent tool that ran it, such as "claude-code". */
  harness: string;
  /** As typed by the user. `run.models` holds what was actually used. */
  requestedModel: string;
  /** As requested by the user. Null means the model's default. */
  effort: string | null;
  prompt: string;
  /** Prompts the user submitted, always 1 in one-shot mode. Compare `run.agentTurns`. */
  userPrompts: number;
  /** Null when the agent left no regular solution file. */
  solution: string | null;
  run: HarnessResult;
  /** Null when not graded. */
  grade: GradeResult | null;
}

/** Whether the prompt already held the answer. Only "flagged" disqualifies the attempt. */
export interface PromptCheck {
  verdict: "clean" | "review" | "flagged";
  /** Null when clean. */
  reason: string | null;
}

/** An attempt without its raw output, which is large and fetched on its own. `check` is null until the prompt is checked. */
export type SavedAttempt = Omit<Attempt, "run"> & { run: Omit<Attempt["run"], "rawOutput">; hasRawResult: boolean; check?: PromptCheck | null };

/** Where challenges are listed and results are kept. */
export interface ResultStore {
  /** Easiest first. */
  challenges(): Promise<PublicChallenge[]>;
  save(attempt: Attempt): Promise<void>;
  /**
   * Has the prompts of saved attempts checked for answers: the given one, or else a batch of those not checked yet.
   * Returns the new verdicts, so an empty list means nothing was left. Absent when results stay on this computer.
   */
  checkPrompts?(id?: string): Promise<(PromptCheck & { id: string })[]>;
  /** Newest first. Also counts the ones that could not be read. */
  list(): Promise<{ attempts: SavedAttempt[]; unreadable: number }>;
  /** The harness's untouched output, or null if there is none. */
  rawResult(id: string): Promise<string | null>;
}
