import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { listChallenges, loadChallenge, readTask } from "../src/core/challenges.ts";

const ROOT = join(import.meta.dirname, "..");

/** Copies latest-render, then overrides fields in its metadata. */
function packWith(t: TestContext, changes: Record<string, unknown>): string {
  const root = mkdtempSync(join(tmpdir(), "spendbench-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of ["challenges/latest-render", "grader/latest-render"]) cpSync(join(ROOT, dir), join(root, dir), { recursive: true });
  const file = join(root, "challenges/latest-render/challenge.json");
  writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), ...changes }));
  return root;
}

test("loads the bundled pack, easiest first", () => {
  const pack = listChallenges(ROOT);
  const levels = pack.map((c) => ["easy", "medium", "hard"].indexOf(c.difficulty));
  assert.deepEqual(levels, levels.toSorted());
  assert.equal(new Set(pack.map((c) => c.title.toLowerCase())).size, pack.length, "titles must be unique");

  const handmade = [
    ["latest-render", 8],
    ["bowling", 31], ["connect", 12], ["discount-engine", 12], ["dominoes", 13], ["poker", 37], ["rest-api", 9], ["two-bucket", 11],
    ["book-store", 20], ["forth", 54], ["plan-under-pressure", 12], ["react", 14], ["sgf-parsing", 23],
  ] as const;
  for (const [id, tests] of handmade) assert.equal(pack.find((c) => c.id === id)?.testCount, tests, id);
});

test("reads the task text", () => {
  assert.match(readTask(loadChallenge(ROOT, "latest-render")), /latest_jobs\(events\)/);
});

test("rejects unknown ids and path traversal", () => {
  assert.throws(() => loadChallenge(ROOT, "nope"), /not found/);
  assert.throws(() => loadChallenge(ROOT, "../grader"), /Invalid challenge id/);
});

test("rejects invalid metadata", (t) => {
  const cases: [Record<string, unknown>, RegExp][] = [
    [{ id: "other" }, /must match its folder/],
    [{ difficulty: "brutal" }, /"difficulty"/],
    [{ test_count: 0 }, /"test_count"/],
    [{ entrypoint: "../../grader/latest-render/test_solution.py" }, /plain file name/],
    [{ description: "missing.md" }, /missing file/],
  ];
  for (const [changes, expected] of cases) {
    assert.throws(() => loadChallenge(packWith(t, changes), "latest-render"), expected);
  }
});

test("rejects a challenge without a grader", (t) => {
  const root = packWith(t, {});
  rmSync(join(root, "grader/latest-render"), { recursive: true });
  assert.throws(() => loadChallenge(root, "latest-render"), /missing grader/);
});
