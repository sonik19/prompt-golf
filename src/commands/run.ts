import { existsSync, lstatSync, readFileSync, rmSync } from "node:fs";
import { basename, join } from "node:path";
import { createInterface } from "node:readline/promises";
import type { Challenge } from "../core/challenges.ts";
import type { Attempt, Grader, HarnessResult, PromptCheck, ResultStore } from "../core/contracts.ts";
import { SpendBenchError } from "../core/errors.ts";
import { SESSION_FILE } from "../stores/session.ts";
import { ENV_FILE } from "../stores/supabase.ts";
import { selectHarness } from "../harnesses/index.ts";
import { createRunFolder, saveAttempt } from "../core/workspace.ts";
import { formatGrade, gradeExitCode } from "./grade.ts";

export interface RunOptions {
  provider?: string;
  harness?: string;
  model?: string;
  effort?: string;
  prompt?: string;
  promptFile?: string;
  maxCost?: number;
  timeout: number;
  grade: boolean;
}

async function ask(question: string): Promise<string> {
  const terminal = createInterface({ input: process.stdin, output: process.stderr });
  try {
    const cancelled = new Promise<never>((_, reject) => {
      terminal.once("close", () => reject(new SpendBenchError("Cancelled")));
    });
    return (await Promise.race([terminal.question(question), cancelled])).trim();
  } finally {
    terminal.close();
  }
}

async function readPrompt({ prompt, promptFile }: RunOptions): Promise<string> {
  if (prompt !== undefined && promptFile !== undefined) {
    throw new SpendBenchError("Use either --prompt or --prompt-file, not both");
  }
  if (prompt !== undefined) return prompt;
  if (promptFile !== undefined) {
    try {
      return readFileSync(promptFile, "utf8");
    } catch (error) {
      throw new SpendBenchError(`Cannot read prompt file: ${(error as Error).message}`);
    }
  }
  if (!process.stdin.isTTY) throw new SpendBenchError("Provide a prompt with --prompt or --prompt-file");
  return ask("Prompt: ");
}

async function readModel({ model }: RunOptions, provider: string): Promise<string> {
  if (model !== undefined) return model;
  if (!process.stdin.isTTY) throw new SpendBenchError("Choose a model with --model");
  return ask(`Model (${provider === "anthropic" ? "haiku, sonnet, opus, fable, or a full model name" : "full model name, such as gpt-6-luna"}): `);
}

/** Dollars. Applies when the harness can enforce it and the user set no other. */
const DEFAULT_MAX_COST = 1;

/** The agent controls this file, so anything but a regular file, such as a symlink, is not read. */
function readSolution(path: string): string | null {
  return lstatSync(path, { throwIfNoEntry: false })?.isFile() ? readFileSync(path, "utf8") : null;
}

const NOT_REPORTED = "not reported";

export function formatAttempt({ run, provider, harness, requestedModel, effort, userPrompts }: Attempt): string {
  const { input, output, cacheRead, cacheWrite } = run.tokens;
  const show = (value: number | null) => value?.toLocaleString("en-US") ?? NOT_REPORTED;
  const cost = run.estimatedCostUsd;
  const rows: [string, string][] = [
    ["Status", run.status.replace("_", " ")],
    ...(run.error ? [["Error", run.error] as [string, string]] : []),
    ["Provider", provider],
    ["Harness", harness],
    ["Model", `${run.models.join(", ") || NOT_REPORTED} (requested: ${requestedModel})`],
    ["Effort", effort ?? "model default"],
    ["User prompts", String(userPrompts)],
    ["Agent turns", show(run.agentTurns)],
    ["Input tokens", show(input)],
    ["Output tokens", show(output)],
    ["Cache read", show(cacheRead)],
    ["Cache write", show(cacheWrite)],
    ["Est. API cost", cost === null ? NOT_REPORTED : `$${cost.toFixed(4)} (estimate at API prices, not a subscription charge)`],
    ["Elapsed", `${(run.durationMs / 1000).toFixed(1)}s`],
  ];
  return rows.map(([label, value]) => `${label.padEnd(15)}${value}`).join("\n");
}

/** What a store must do to keep a run. */
type RunStore = Pick<ResultStore, "save" | "checkPrompts">;

export function formatCheck({ verdict, reason }: PromptCheck): string {
  if (verdict === "clean") return "passed";
  return verdict === "review" ? `unsure. ${reason} The result still counts.` : `disqualified. ${reason} The result does not count.`;
}

/**
 * The run was paid for, so a failed upload is reported and never loses it. Returns whether it was stored. A failed
 * prompt check does not change that, because it can be made later.
 */
export async function storeAttempt(store: RunStore, attempt: Attempt, runDir: string): Promise<boolean> {
  try {
    await store.save(attempt);
  } catch (error) {
    console.error(`The result was not uploaded: ${(error as Error).message}\nIt is safe on this computer. Try again with: spendbench upload ${runDir}`);
    return false;
  }
  try {
    const [check] = (await store.checkPrompts?.(attempt.id)) ?? [];
    if (check) console.log(`${"Prompt check".padEnd(15)}${formatCheck(check)}`);
  } catch (error) {
    console.error(`The result is saved, but its prompt was not checked: ${(error as Error).message}\nTry again with: spendbench check`);
  }
  return true;
}

/** Runs, grades and stores one one-shot attempt. Returns the exit code. */
export async function run(challenge: Challenge, grader: Grader, options: RunOptions, store: RunStore): Promise<number> {
  const { harness, provider } = selectHarness(options.harness, options.provider);
  if (options.maxCost !== undefined && !harness.limitsCost) {
    throw new SpendBenchError(`Harness "${harness.id}" cannot stop at a cost, so --max-cost would have no effect. Use --timeout instead.`);
  }
  const model = await readModel(options, provider);
  const prompt = await readPrompt(options);
  if (!prompt.trim()) throw new SpendBenchError("The prompt is empty");

  // Before the model runs, so that a grading problem cannot waste a paid attempt.
  if (options.grade) await grader.prepare();

  const { runDir, workspaceDir } = createRunFolder(challenge);
  const createdAt = new Date().toISOString();
  console.error(`Running ${challenge.id} with ${model}${harness.limitsCost ? "" : ` (no cost limit: ${harness.id} has none)`}...`);
  let result: HarnessResult;
  try {
    result = await harness.run({
      workspaceDir,
      denyRead: [challenge.graderDir, ...[ENV_FILE, SESSION_FILE].filter((file) => existsSync(file))],
      prompt,
      model,
      effort: options.effort,
      timeoutMs: options.timeout * 60_000,
      maxCostUsd: harness.limitsCost ? (options.maxCost ?? DEFAULT_MAX_COST) : undefined,
    });
  } catch (error) {
    rmSync(runDir, { recursive: true, force: true });
    throw error;
  }

  const solutionPath = join(workspaceDir, challenge.entrypoint);
  const solution = readSolution(solutionPath);
  const attempt: Attempt = {
    id: basename(runDir),
    createdAt,
    challengeId: challenge.id,
    challengeVersion: challenge.version,
    mode: "one-shot",
    provider,
    harness: harness.id,
    requestedModel: model,
    effort: options.effort ?? null,
    prompt,
    userPrompts: 1,
    solution,
    run: result,
    grade: null,
  };
  saveAttempt(runDir, attempt);

  const unchanged = solution === readFileSync(join(challenge.dir, challenge.entrypoint), "utf8");
  console.log(formatAttempt(attempt));
  console.log(`${"Solution".padEnd(15)}${solution === null ? "missing" : solutionPath}${unchanged ? " (unchanged from the starter)" : ""}`);
  console.log(`${"Saved in".padEnd(15)}${runDir}${result.rawOutput ? "" : " (no raw result: the harness printed nothing)"}`);
  if (!options.grade) return !(await storeAttempt(store, attempt, runDir)) ? 2 : result.status === "completed" ? 0 : 1;

  // Whatever the agent left is graded, even if it ran out of time or budget.
  attempt.grade = await grader.grade(challenge, solution);
  saveAttempt(runDir, attempt);
  console.log(formatGrade(attempt.grade));
  return (await storeAttempt(store, attempt, runDir)) ? gradeExitCode(attempt.grade) : 2;
}
