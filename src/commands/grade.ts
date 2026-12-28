import { readFileSync } from "node:fs";
import type { Challenge } from "../core/challenges.ts";
import type { Grader, GradeResult } from "../core/contracts.ts";
import { SpendBenchError } from "../core/errors.ts";

const MAX_FAILURES = 5;

/** 0 = every test passed, 1 = the solution fell short, 2 = the setup broke and there is no score. */
export function gradeExitCode(result: GradeResult): number {
  if (result.status === "error") return 2;
  return result.passed === result.total ? 0 : 1;
}

export function formatGrade(result: GradeResult): string {
  if (result.status === "error") return `Tests          not scored: grading failed, which is not the solution's fault\n${result.error}`;
  const lines = [`Tests          ${result.passed}/${result.total} passed${result.status === "timed_out" ? " (time limit reached)" : ""}`];
  for (const { test, message } of result.failures.slice(0, MAX_FAILURES)) lines.push(`  FAIL ${test}: ${message}`);
  const hidden = result.failures.length - MAX_FAILURES;
  if (hidden > 0) lines.push(`  ...and ${hidden} more`);
  return lines.join("\n");
}

/** Grades an existing solution file. Returns the exit code. */
export async function grade(challenge: Challenge, grader: Grader, file: string): Promise<number> {
  let solution: string;
  try {
    solution = readFileSync(file, "utf8");
  } catch (error) {
    throw new SpendBenchError(`Cannot read solution: ${(error as Error).message}`);
  }
  const result = await grader.grade(challenge, solution);
  console.log(formatGrade(result));
  return gradeExitCode(result);
}
