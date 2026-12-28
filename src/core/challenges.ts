import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { SpendBenchError } from "./errors.ts";

const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export interface Challenge {
  id: string;
  title: string;
  difficulty: (typeof DIFFICULTIES)[number];
  version: number;
  language: "python";
  /** File the competitor edits, relative to `dir`. */
  entrypoint: string;
  function: string;
  /** Task text, relative to `dir`. */
  description: string;
  testCount: number;
  /** Public files. The only directory that may be copied into an agent workspace. */
  dir: string;
  /** Private tests. Must never be exposed to an agent. */
  graderDir: string;
}

export function loadChallenge(root: string, id: string): Challenge {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    throw new SpendBenchError(`Invalid challenge id "${id}" (use lowercase words joined by hyphens)`);
  }
  const dir = join(root, "challenges", id);
  const graderDir = join(root, "grader", id);
  const file = join(dir, "challenge.json");
  if (!existsSync(file)) throw new SpendBenchError(`Challenge "${id}" not found in ${join(root, "challenges")}`);

  const check: (ok: boolean, message: string) => asserts ok = (ok, message) => {
    if (!ok) throw new SpendBenchError(`${file}: ${message}`);
  };

  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new SpendBenchError(`${file}: ${(error as Error).message}`);
  }
  check(typeof raw === "object" && raw !== null && !Array.isArray(raw), "expected a JSON object");
  const data = raw as Record<string, unknown>;

  const text = (key: string): string => {
    const value = data[key];
    check(typeof value === "string" && value.trim() !== "", `"${key}" must be a nonempty string`);
    return value;
  };
  const count = (key: string): number => {
    const value = data[key];
    check(typeof value === "number" && Number.isInteger(value) && value > 0, `"${key}" must be a positive integer`);
    return value;
  };
  const publicFile = (key: string): string => {
    const name = text(key);
    check(name === basename(name) && !name.includes("\\"), `"${key}" must be a plain file name`);
    check(existsSync(join(dir, name)), `"${key}" points to missing file ${name}`);
    return name;
  };

  check(data.id === id, `"id" must match its folder name "${id}"`);
  const difficulty = DIFFICULTIES.find((d) => d === data.difficulty);
  check(difficulty !== undefined, `"difficulty" must be one of ${DIFFICULTIES.join(", ")}`);
  check(data.language === "python", `"language" must be "python"`);
  check(existsSync(join(graderDir, "test_solution.py")), `missing grader ${join(graderDir, "test_solution.py")}`);

  const fn = text("function");
  check(/^[A-Za-z_]\w*$/.test(fn), `"function" must be a Python function name`);

  return {
    id,
    title: text("title"),
    difficulty,
    version: count("version"),
    language: "python",
    entrypoint: publicFile("entrypoint"),
    function: fn,
    description: publicFile("description"),
    testCount: count("test_count"),
    dir,
    graderDir,
  };
}

/** All challenges, easiest first. */
export function listChallenges(root: string): Challenge[] {
  const base = join(root, "challenges");
  if (!existsSync(base)) throw new SpendBenchError(`No challenges folder in ${root} (set one with --root)`);
  return readdirSync(base, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => loadChallenge(root, entry.name))
    .sort(
      (a, b) =>
        DIFFICULTIES.indexOf(a.difficulty) - DIFFICULTIES.indexOf(b.difficulty) || a.id.localeCompare(b.id),
    );
}

/** What anyone may see. Leaves out the private grader. */
export type PublicChallenge = Pick<Challenge, "id" | "title" | "difficulty" | "version" | "language" | "testCount"> & { task: string };

export function publicChallenges(root: string): PublicChallenge[] {
  return listChallenges(root).map((challenge) => {
    const { id, title, difficulty, version, language, testCount } = challenge;
    return { id, title, difficulty, version, language, testCount, task: readTask(challenge) };
  });
}

export function readTask(challenge: Challenge): string {
  return readFileSync(join(challenge.dir, challenge.description), "utf8");
}
