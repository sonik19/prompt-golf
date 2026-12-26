import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { get } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { listChallenges } from "../src/core/challenges.ts";
import type { Attempt } from "../src/core/contracts.ts";
import { saveAttempt } from "../src/core/workspace.ts";
import { startServer } from "../src/ui/server.ts";

const ROOT = join(import.meta.dirname, "..");
const runs = mkdtempSync(join(tmpdir(), "arena-test-"));
let url: string;
let close: () => void;

const attempt = (id: string, createdAt: string): Attempt => ({
  id, createdAt, challengeId: "latest-render", challengeVersion: 1, mode: "one-shot", provider: "anthropic", harness: "claude-code",
  requestedModel: "haiku", effort: "low", prompt: "<b>my prompt</b>", userPrompts: 1, solution: "x = 1", grade: null,
  run: {
    status: "completed", models: ["m"], tokens: { input: 1, output: 2, cacheRead: null, cacheWrite: 4 },
    estimatedCostUsd: 0.1, agentTurns: 3, durationMs: 10, rawOutput: "raw bytes",
  },
});

before(async () => {
  for (const [id, date] of [["old-1", "2026-01-01"], ["new-1", "2026-01-02"]] as const) {
    mkdirSync(join(runs, id));
    saveAttempt(join(runs, id), attempt(id, date));
  }
  mkdirSync(join(runs, "in-progress"));
  mkdirSync(join(runs, "broken"));
  writeFileSync(join(runs, "broken", "run.json"), "{");
  ({ url, close } = await startServer(ROOT, 0, runs));
});
after(() => {
  close();
  rmSync(runs, { recursive: true, force: true });
});

test("serves tasks and saved runs, newest first, and counts unreadable ones", async () => {
  const data: any = await (await fetch(`${url}/api/data`)).json();
  assert.deepEqual(data.challenges.map((c: any) => c.id), listChallenges(ROOT).map((c) => c.id));
  assert.match(data.challenges[0].task, /latest_jobs/);
  assert.deepEqual(data.attempts.map((a: any) => a.id), ["new-1", "old-1"]);
  assert.equal(data.attempts[0].prompt, "<b>my prompt</b>");
  assert.equal(data.attempts[0].run.tokens.cacheRead, null);
  assert.equal(data.unreadable, 2);
});

test("serves the page and raw results, and nothing else", async () => {
  for (const path of ["/", "/app.js", "/mock.js", "/style.css"]) assert.equal((await fetch(url + path)).status, 200, path);
  assert.equal(await (await fetch(`${url}/raw/new-1`)).text(), "raw bytes");
  for (const path of ["/raw/..%2f..", "/raw/nope", "/raw/in-progress", "/package.json", "/constructor"]) {
    assert.equal((await fetch(url + path)).status, 404, path);
  }
  assert.equal((await fetch(url, { method: "POST" })).status, 405);
});

test("refuses requests for another host name", async () => {
  const status = await new Promise((resolve, reject) => {
    get(`${url}/api/data`, { headers: { host: "evil.example" } }, (response) => resolve(response.resume().statusCode)).on("error", reject);
  });
  assert.equal(status, 403);
});

test("reads runs saved before provider and harness were separate", async () => {
  const file = join(runs, "old-1", "run.json");
  const { provider, harness, ...saved } = JSON.parse(readFileSync(file, "utf8"));
  writeFileSync(file, JSON.stringify({ ...saved, providerId: harness }));
  const data: any = await (await fetch(`${url}/api/data`)).json();
  const old = data.attempts.find((a: any) => a.id === "old-1");
  assert.deepEqual([old.provider, old.harness], [provider, harness]);
});
