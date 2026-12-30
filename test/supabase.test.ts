import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type IncomingMessage } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { storeAttempt } from "../src/commands/run.ts";
import { listChallenges, publicChallenges } from "../src/core/challenges.ts";
import type { Attempt } from "../src/core/contracts.ts";
import { loadAttempt, saveAttempt } from "../src/core/workspace.ts";
import { PUBLISHABLE_KEY } from "../src/stores/project.ts";
import { readSecretKey, SupabaseStore } from "../src/stores/supabase.ts";

const ROOT = join(import.meta.dirname, "..");

const ATTEMPT: Attempt = {
  id: "latest-render-abc123", createdAt: "2026-01-01T00:00:00.000Z", challengeId: "latest-render", challengeVersion: 1, mode: "one-shot",
  provider: "anthropic", harness: "claude-code", requestedModel: "haiku", effort: null, prompt: "it's \"mine\" 🎯", userPrompts: 1, solution: "x = 1\n",
  run: {
    status: "failed", models: ["a", "b"], tokens: { input: 1, output: 2, cacheRead: null, cacheWrite: 4 },
    estimatedCostUsd: 0.0123, agentTurns: 3, durationMs: 10.5, rawOutput: "raw", error: "stopped",
  },
  grade: { status: "graded", passed: 7, total: 8, failures: [{ test: "t", message: "m" }] },
};

const CHECK = { verdict: "clean", reason: null };

const LOGIN = { current: async () => ({ accessToken: "user-token", name: "octocat" }) };

/** A stand-in for Supabase's API. No real database is used. */
async function fakeApi(t: TestContext, respond: (request: IncomingMessage, body: any) => [status: number, body?: unknown]) {
  const calls: { method: string; url: string; key: unknown; login: unknown; body: any }[] = [];
  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    const body = text ? JSON.parse(text) : undefined;
    calls.push({ method: request.method!, url: request.url!, key: request.headers.apikey, login: request.headers.authorization, body });
    const [status, result] = respond(request, body);
    response.writeHead(status).end(result === undefined ? "" : JSON.stringify(result));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { calls, url, store: new SupabaseStore("sb_secret_test", url, LOGIN) };
}

test("saves an attempt as the signed-in user and reads the same one back", async (t) => {
  let saved: any;
  const { store, calls } = await fakeApi(t, (request, body) => {
    if (request.method === "POST") saved = body[0];
    if (request.method === "POST") return [201];
    const { raw_output, ...row } = saved;
    return [200, request.url!.includes("select=raw_output") ? [{ raw_output }] : [{ ...row, has_raw_output: raw_output !== null, check: CHECK }]];
  });
  await store.save(ATTEMPT);
  const { rawOutput, ...run } = ATTEMPT.run;
  assert.deepEqual(await store.list(), { attempts: [{ ...ATTEMPT, run, hasRawResult: true, check: CHECK }], unreadable: 0 });
  assert.equal(await store.rawResult(ATTEMPT.id), rawOutput);
  assert.ok(calls.every(({ key, login }) => key === PUBLISHABLE_KEY && login === "Bearer user-token"), "never the secret key");
  assert.ok(!("user_id" in calls[0]!.body[0]), "the database decides the owner");
  assert.ok(!calls[1]!.url.includes("raw_output,") && calls[1]!.url.includes("has_raw_output"));
});

test("replaces characters Postgres cannot store", async (t) => {
  const { store, calls } = await fakeApi(t, () => [201]);
  await store.save({ ...ATTEMPT, solution: "a\0b", grade: { status: "error", passed: null, total: 8, failures: [], error: "cut \ud83d" } });
  assert.deepEqual([calls[0]!.body[0].solution, calls[0]!.body[0].grade.error], ["a\uFFFDb", "cut \uFFFD"]);
});

test("reads every page of results", async (t) => {
  const row = { models: [], id: "x" };
  const { store, calls } = await fakeApi(t, (request) => [200, Array(request.url!.includes("offset=0") ? 1000 : 5).fill(row)]);
  assert.equal((await store.list()).attempts.length, 1005);
  assert.equal(calls.length, 2);
});

test("lists challenges with the public key only", async (t) => {
  const { store, calls } = await fakeApi(t, () => [200, publicChallenges(ROOT)]);
  assert.deepEqual((await store.challenges()).map((c) => c.id), listChallenges(ROOT).map((c) => c.id));
  assert.deepEqual([calls[0]!.key, calls[0]!.login], [PUBLISHABLE_KEY, undefined]);
});

test("pushes the pack, and downloads a challenge identical to its files", async (t) => {
  const tables: Record<string, any[]> = {};
  const { store, calls, url } = await fakeApi(t, (request, body) => {
    const table = /v1\/(\w+)/.exec(request.url!)![1]!;
    if (request.method === "POST") return (tables[table] = body), [201];
    const row = tables.challenges!.find((c) => request.url!.includes(`id=eq.${c.id}&`));
    return [200, row ? [{ ...row, challenge_graders: tables.challenge_graders!.find((g) => g.challenge_id === row.id) }] : []];
  });
  assert.equal(await store.push(ROOT), listChallenges(ROOT).length);
  assert.ok(tables.challenges!.every((row) => !JSON.stringify(row).includes("import pytest")), "tests must stay out of the public table");

  const original = listChallenges(ROOT).find((c) => c.id === "forth")!;
  const copy = await store.challenge("forth");
  t.after(() => rmSync(join(copy.dir, "..", ".."), { recursive: true, force: true }));
  assert.deepEqual({ ...copy, dir: "", graderDir: "" }, { ...original, dir: "", graderDir: "" });
  for (const file of ["task.md", "solution.py"]) assert.equal(readFileSync(join(copy.dir, file), "utf8"), readFileSync(join(original.dir, file), "utf8"));
  assert.equal(readFileSync(join(copy.graderDir, "test_solution.py"), "utf8"), readFileSync(join(original.graderDir, "test_solution.py"), "utf8"));
  await assert.rejects(store.challenge("nope"), /not found in Supabase/);
  const [pushes, downloads] = [calls.filter((c) => c.method === "POST"), calls.filter((c) => c.method === "GET")];
  assert.ok(pushes.every(({ key }) => key === "sb_secret_test"));
  assert.ok(downloads.every(({ key, login }) => key === PUBLISHABLE_KEY && login === "Bearer user-token"), "never the secret key");

  // Someone without the secret key gets the same.
  const other = await new SupabaseStore("", url, LOGIN).challenge("forth");
  t.after(() => rmSync(join(other.dir, "..", ".."), { recursive: true, force: true }));
  assert.notEqual(other.dir, original.dir);
  assert.equal(readFileSync(join(other.graderDir, "test_solution.py"), "utf8"), readFileSync(join(original.graderDir, "test_solution.py"), "utf8"));
});

test("explains a missing key, a refusal and an unreachable server", async (t) => {
  const { store, url } = await fakeApi(t, () => [401, { message: "Invalid API key" }]);
  await assert.rejects(store.check(), /refused the request \(401\): Invalid API key/);
  await assert.rejects(new SupabaseStore("", url, LOGIN).push(ROOT), /needs the Supabase secret key/);
  await assert.rejects(new SupabaseStore("key", "http://127.0.0.1:1", LOGIN).check(), /Cannot reach Supabase/);
});

test("keeps a run that could not be uploaded, ready to upload again", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "spendbench-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  saveAttempt(dir, ATTEMPT);
  const error = t.mock.method(console, "error", () => {});
  const { store } = await fakeApi(t, () => [500]);
  assert.equal(await storeAttempt(store, ATTEMPT, dir), false);
  assert.match(String(error.mock.calls[0]!.arguments[0]), /safe on this computer.* upload /s);
  assert.deepEqual(loadAttempt(dir), ATTEMPT);
});

test("has the prompt checked after an upload, and keeps the upload if that fails", async (t) => {
  const log = t.mock.method(console, "log", () => {});
  const error = t.mock.method(console, "error", () => {});
  let status = 200;
  const { store, calls } = await fakeApi(t, (request) => (request.url!.startsWith("/functions/")
    ? [status, status === 200 ? [{ id: ATTEMPT.id, verdict: "flagged", reason: "The reason." }] : { message: "Try later" }] : [201]));
  assert.equal(await storeAttempt(store, ATTEMPT, "/run"), true);
  assert.match(String(log.mock.calls[0]!.arguments[0]), /disqualified\. The reason\./);
  assert.deepEqual([calls[1]!.url, calls[1]!.login, calls[1]!.body], ["/functions/v1/check-prompts", "Bearer user-token", { id: ATTEMPT.id }]);
  status = 502;
  assert.equal(await storeAttempt(store, ATTEMPT, "/run"), true);
  assert.match(String(error.mock.calls[0]!.arguments[0]), /not checked.*Try later.*spendbench check/s);
  assert.equal(await storeAttempt({ save: async () => {} }, ATTEMPT, "/run"), true, "runs kept on this computer are not checked");
});

test("reads the secret key from a file", { skip: process.env.SUPABASE_SECRET_KEY !== undefined }, (t) => {
  const dir = mkdtempSync(join(tmpdir(), "spendbench-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, ".env");
  assert.equal(readSecretKey(file), undefined);
  writeFileSync(file, "SUPABASE_SECRET_KEY=\n");
  assert.equal(readSecretKey(file), undefined);
  writeFileSync(file, "# note\nSUPABASE_SECRET_KEY=abc\n");
  assert.equal(readSecretKey(file), "abc");
});
