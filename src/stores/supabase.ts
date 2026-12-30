import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { parseEnv } from "node:util";
import { listChallenges, loadChallenge, readTask, type Challenge, type PublicChallenge } from "../core/challenges.ts";
import type { Attempt, GradeResult, PromptCheck, ResultStore, SavedAttempt } from "../core/contracts.ts";
import { SpendBenchError, InfrastructureError } from "../core/errors.ts";
import { PROJECT_URL, PUBLISHABLE_KEY } from "./project.ts";
import { Session } from "./session.ts";

/** Holds the secret key, which can read and change everything, so agents must not see it. */
export const ENV_FILE = join(import.meta.dirname, "..", "..", ".env");

/** The API returns at most this many rows at a time. */
const PAGE = 1000;

export function readSecretKey(file = ENV_FILE): string | undefined {
  return process.env.SUPABASE_SECRET_KEY || (existsSync(file) ? parseEnv(readFileSync(file, "utf8")).SUPABASE_SECRET_KEY : undefined) || undefined;
}

/** Postgres rejects NUL characters and broken surrogate pairs, and untrusted output may hold either. */
const storable = (_: string, value: unknown) => (typeof value === "string" ? Buffer.from(value).toString().replaceAll("\0", "\uFFFD") : value);

interface AttemptRow {
  id: string;
  created_at: string;
  challenge_id: string;
  challenge_version: number;
  mode: "one-shot";
  provider: string;
  harness: string;
  requested_model: string;
  effort: string | null;
  prompt: string;
  user_prompts: number;
  solution: string | null;
  status: Attempt["run"]["status"];
  error: string | null;
  models: string[];
  input_tokens: number | null;
  output_tokens: number | null;
  cache_read_tokens: number | null;
  cache_write_tokens: number | null;
  estimated_cost_usd: number | null;
  agent_turns: number | null;
  duration_ms: number;
  grade: GradeResult | null;
}
const COLUMNS = "id,created_at,challenge_id,challenge_version,mode,provider,harness,requested_model,effort,prompt,user_prompts,solution,status,error,models,"
  + "input_tokens,output_tokens,cache_read_tokens,cache_write_tokens,estimated_cost_usd,agent_turns,duration_ms,grade,check:attempt_checks(verdict,reason),has_raw_output";

function toRow({ run, ...attempt }: Attempt): AttemptRow & { raw_output: string | null } {
  return {
    id: attempt.id,
    created_at: attempt.createdAt,
    challenge_id: attempt.challengeId,
    challenge_version: attempt.challengeVersion,
    mode: attempt.mode,
    provider: attempt.provider,
    harness: attempt.harness,
    requested_model: attempt.requestedModel,
    effort: attempt.effort,
    prompt: attempt.prompt,
    user_prompts: attempt.userPrompts,
    solution: attempt.solution,
    status: run.status,
    error: run.error ?? null,
    models: run.models,
    input_tokens: run.tokens.input,
    output_tokens: run.tokens.output,
    cache_read_tokens: run.tokens.cacheRead,
    cache_write_tokens: run.tokens.cacheWrite,
    estimated_cost_usd: run.estimatedCostUsd,
    agent_turns: run.agentTurns,
    duration_ms: run.durationMs,
    grade: attempt.grade,
    raw_output: run.rawOutput || null,
  };
}

function fromRow(row: AttemptRow & { has_raw_output: boolean; check: PromptCheck | null }): SavedAttempt {
  return {
    id: row.id,
    createdAt: row.created_at,
    challengeId: row.challenge_id,
    challengeVersion: row.challenge_version,
    mode: row.mode,
    provider: row.provider,
    harness: row.harness,
    requestedModel: row.requested_model,
    effort: row.effort,
    prompt: row.prompt,
    userPrompts: row.user_prompts,
    solution: row.solution,
    run: {
      status: row.status,
      ...(row.error === null ? {} : { error: row.error }),
      models: row.models,
      tokens: { input: row.input_tokens, output: row.output_tokens, cacheRead: row.cache_read_tokens, cacheWrite: row.cache_write_tokens },
      estimatedCostUsd: row.estimated_cost_usd,
      agentTurns: row.agent_turns,
      durationMs: row.duration_ms,
    },
    grade: row.grade,
    hasRawResult: row.has_raw_output,
    check: row.check,
  };
}

/**
 * Who a request is made as. Anyone can read challenges, a signed-in user can also read the grading tests, save
 * results and read their own, and the project's owner, who has the secret key, can do everything.
 */
type Role = "anyone" | "user" | "owner";

/** Challenges and results in Supabase. */
export class SupabaseStore implements ResultStore {
  private readonly secretKey: string | undefined;
  private readonly url: string;
  private readonly session: Pick<Session, "current">;

  constructor(secretKey = readSecretKey(), url = PROJECT_URL, session: Pick<Session, "current"> = new Session()) {
    this.secretKey = secretKey;
    this.url = url;
    this.session = session;
  }

  private async request<T>(role: Role, path: string, rows?: object, prefer?: string): Promise<T> {
    if (role === "owner" && !this.secretKey) {
      throw new InfrastructureError("This needs the Supabase secret key. Copy .env.example to .env and add it there.");
    }
    const login = role === "user" ? await this.session.current() : null;
    let response: Response;
    let body: string;
    try {
      response = await fetch(`${this.url}/${path.startsWith("functions/") ? "" : "rest/v1/"}${path}`, {
        method: rows ? "POST" : "GET",
        headers: {
          apikey: role === "owner" ? this.secretKey! : PUBLISHABLE_KEY,
          ...(login ? { Authorization: `Bearer ${login.accessToken}` } : {}),
          ...(rows ? { "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) } : {}),
        },
        body: rows && JSON.stringify(rows, storable),
        signal: AbortSignal.timeout(30_000),
      });
      body = await response.text();
    } catch (error) {
      throw new InfrastructureError(`Cannot reach Supabase: ${((error as Error).cause as Error | undefined)?.message ?? (error as Error).message}`);
    }
    if (!response.ok) {
      let message = body.slice(0, 500);
      try {
        message = JSON.parse(body).message ?? message;
      } catch {} // Not JSON, so shown as it is.
      throw new InfrastructureError(`Supabase refused the request (${response.status}): ${message}`);
    }
    return (body ? JSON.parse(body) : null) as T;
  }

  /** Returns the signed-in user's name. Throws if nobody is signed in or Supabase does not accept the login. */
  async check(): Promise<string> {
    await this.request("user", "attempts?select=id&limit=1");
    return (await this.session.current()).name;
  }

  challenges(): Promise<PublicChallenge[]> {
    return this.request("anyone", "challenges?select=id,title,difficulty,version,language,testCount:test_count,task&order=difficulty,id");
  }

  /**
   * Downloads one challenge and its grading tests to a temporary folder, laid out like the repository. Needs a login,
   * because the tests are not public.
   */
  async challenge(id: string): Promise<Challenge> {
    const [row] = await this.request<any[]>("user", `challenges?id=eq.${encodeURIComponent(id)}&select=*,challenge_graders(tests)`);
    if (!row) throw new SpendBenchError(`Challenge "${id}" not found in Supabase`);
    if (!row.challenge_graders) throw new InfrastructureError(`Challenge "${id}" has no grading tests in Supabase. Upload them with: npm run spendbench -- push`);

    // Under home, which the agents' sandboxes hide.
    const base = join(homedir(), ".spendbench");
    mkdirSync(base, { recursive: true, mode: 0o700 });
    const root = mkdtempSync(join(base, "challenge-"));
    process.once("exit", () => rmSync(root, { recursive: true, force: true }));
    const dir = join(root, "challenges", basename(row.id));
    const graderDir = join(root, "grader", basename(row.id));
    for (const folder of [dir, graderDir]) mkdirSync(folder, { recursive: true });
    const { title, difficulty, version, language, entrypoint } = row;
    writeFileSync(join(dir, "challenge.json"), JSON.stringify({
      id: row.id, title, difficulty, version, language, entrypoint, function: row.function_name, description: "task.md", test_count: row.test_count,
    }));
    writeFileSync(join(dir, "task.md"), row.task);
    writeFileSync(join(dir, basename(entrypoint)), row.starter);
    writeFileSync(join(graderDir, "test_solution.py"), row.challenge_graders.tests);
    return loadChallenge(root, row.id);
  }

  /** Adds or replaces every challenge in a local pack. Challenges that exist only in Supabase stay. */
  async push(root: string): Promise<number> {
    const challenges = listChallenges(root);
    const renamed = challenges.find((c) => c.description !== "task.md");
    if (renamed) throw new SpendBenchError(`The task file of "${renamed.id}" must be called task.md`);
    const replace = "resolution=merge-duplicates,return=minimal";
    await this.request("owner", "challenges", challenges.map((c) => ({
      id: c.id, title: c.title, difficulty: c.difficulty, version: c.version, language: c.language, entrypoint: c.entrypoint,
      function_name: c.function, test_count: c.testCount, task: readTask(c), starter: readFileSync(join(c.dir, c.entrypoint), "utf8"),
    })), replace);
    await this.request("owner", "challenge_graders", challenges.map((c) => ({
      challenge_id: c.id, tests: readFileSync(join(c.graderDir, "test_solution.py"), "utf8"),
    })), replace);
    return challenges.length;
  }

  /** Saves an attempt to the signed-in user's account. One that is already there stays as it is, so an upload can be repeated. */
  async save(attempt: Attempt): Promise<void> {
    await this.request("user", "attempts?on_conflict=id", [toRow(attempt)], "resolution=ignore-duplicates,return=minimal");
  }

  async checkPrompts(id?: string): Promise<(PromptCheck & { id: string })[]> {
    return this.request("user", "functions/v1/check-prompts", { id });
  }

  async list(): Promise<{ attempts: SavedAttempt[]; unreadable: number }> {
    const attempts: SavedAttempt[] = [];
    for (;;) {
      const rows = await this.request<any[]>("user", `attempts?select=${COLUMNS}&order=created_at.desc,id&limit=${PAGE}&offset=${attempts.length}`);
      attempts.push(...rows.map(fromRow));
      if (rows.length < PAGE) return { attempts, unreadable: 0 };
    }
  }

  async rawResult(id: string): Promise<string | null> {
    const [row] = await this.request<{ raw_output: string | null }[]>("user", `attempts?id=eq.${encodeURIComponent(id)}&select=raw_output`);
    return row?.raw_output ?? null;
  }
}
