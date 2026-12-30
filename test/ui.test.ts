import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { get } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import { listChallenges } from "../src/core/challenges.ts";
import type { Attempt } from "../src/core/contracts.ts";
import { saveAttempt } from "../src/core/workspace.ts";
import { LocalStore } from "../src/stores/local.ts";
import { exportSite } from "../src/ui/export.ts";
import { startServer } from "../src/ui/server.ts";

const ROOT = join(import.meta.dirname, "..");
const runs = mkdtempSync(join(tmpdir(), "spendbench-test-"));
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
  ({ url, close } = await startServer(new LocalStore(ROOT, runs), 0));
});
after(() => {
  close();
  rmSync(runs, { recursive: true, force: true });
});

test("serves tasks and saved runs, newest first, and counts unreadable ones", async () => {
  const data: any = await (await fetch(`${url}/api/data`)).json();
  assert.deepEqual(data.challenges.map((c: any) => c.id), listChallenges(ROOT).map((c) => c.id));
  assert.match(data.challenges.find((c: any) => c.id === "latest-render").task, /latest_jobs/);
  assert.deepEqual(data.attempts.map((a: any) => a.id), ["new-1", "old-1"]);
  assert.equal(data.attempts[0].prompt, "<b>my prompt</b>");
  assert.equal(data.attempts[0].run.tokens.cacheRead, null);
  assert.equal(data.unreadable, 2);
});

test("serves the page and raw results, and nothing else", async () => {
  for (const path of ["/", "/app.js", "/data.js", "/style.css", "/archivo.woff2", "/red-hat-mono.woff2", "/favicon.svg", "/favicon.ico", "/apple-touch-icon.png"]) assert.equal((await fetch(url + path)).status, 200, path);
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

test("reports a failing store without stopping", async () => {
  const broken = new LocalStore("/nonexistent", runs);
  const server = await startServer(broken, 0);
  const response = await fetch(`${server.url}/api/data`);
  assert.deepEqual([response.status, /No challenges folder/.test(await response.text())], [500, true]);
  assert.equal((await fetch(server.url)).status, 200);
  server.close();
});

test("exports a public site that shows results only to a signed-in user", async (t) => {
  const out = join(runs, "site");
  exportSite(out);
  assert.deepEqual(readdirSync(out).sort(), ["_headers", "app.js", "apple-touch-icon.png", "archivo.woff2", "config.js", "data.js", "favicon.ico", "favicon.svg", "index.html", "red-hat-mono.woff2", "style.css", "supabase.js"]);
  assert.match(readFileSync(join(out, "_headers"), "utf8"), /connect-src https:\/\/\w+\.supabase\.co;/);
  assert.match(readFileSync(join(out, "config.js"), "utf8"), /sb_publishable_/);
  assert.match(readFileSync(join(out, "index.html"), "utf8"), /supabase\.js"><\/script>\s*<script type="module" src="\/app\.js">/);
  for (const file of readdirSync(out)) assert.doesNotMatch(readFileSync(join(out, file), "utf8"), /sb_secret_\w/, file);

  let session: any = null;
  const tables: string[] = [];
  const inserted: any[] = [];
  let insertError: any = null;
  const row = { id: "r", status: "completed", error: null, models: ["m"], input: 1, output: 2, cacheRead: null, cacheWrite: 4, estimatedCostUsd: 0.1, agentTurns: 3, durationMs: 10, grade: null };
  const query = (table: string): any => {
    tables.push(table);
    const result = Promise.resolve({ data: table === "attempts" ? [row] : [{ id: "x" }], error: null });
    const chain: any = Object.assign(result, { select: () => chain, order: () => chain, range: () => chain, insert: (row: any) => { inserted.push([table, row]); return Promise.resolve({ error: insertError }); } });
    return chain;
  };
  const auth = { initialize: async () => ({ error: null }), getSession: async () => ({ data: { session } }) };
  const replaced: string[] = [];
  const globals = globalThis as any;
  globals.supabase = { createClient: () => ({ auth, from: query }) };
  globals.location = { search: "?error=access_denied", pathname: "/", origin: "https://site.example" };
  globals.history = { replaceState: (...args: string[]) => replaced.push(args[2]!) };
  t.after(() => { for (const name of ["supabase", "location", "history"]) delete globals[name]; });

  const { account, discussion, loadData, reportCheck } = await import(pathToFileURL(join(out, "data.js")).href);
  assert.deepEqual(await loadData(), { challenges: [{ id: "x" }], attempts: [] });
  assert.deepEqual([tables, account.user, account.error, replaced], [["challenges"], null, "Sign-in was cancelled.", ["/"]]);

  globals.location.search = "";
  session = { user: { id: "u1", user_metadata: { user_name: "octocat" } } };
  const { attempts: [attempt] } = await loadData();
  assert.deepEqual(account.user, { id: "u1", name: "octocat" });
  assert.deepEqual(attempt, {
    id: "r", grade: null,
    run: { status: "completed", error: null, models: ["m"], tokens: { input: 1, output: 2, cacheRead: null, cacheWrite: 4 }, estimatedCostUsd: 0.1, agentTurns: 3, durationMs: 10 },
  });

  await reportCheck("r", "It was only an example.");
  await reportCheck("r", "");
  assert.deepEqual(inserted, [["attempt_reports", { attempt_id: "r", message: "It was only an example." }], ["attempt_reports", { attempt_id: "r", message: null }]]);
  insertError = { code: "23505" };
  await reportCheck("r", "again");
  insertError = { code: "42501" };
  await assert.rejects(reportCheck("r", ""), /wasn't sent/);
});

test("loads, adds and deletes discussion posts", async (t) => {
  const out = join(runs, "discussion-site");
  exportSite(out);
  let calls: any[] = [];
  let answer: any;
  const chain: any = new Proxy({}, {
    get: (_, name) => (name === "then"
      ? (resolve: any) => resolve(answer)
      : (...args: any[]) => { if (name !== "select") calls.push([name, ...args]); return chain; }),
  });
  const globals = globalThis as any;
  globals.supabase = { createClient: () => ({ auth: {}, from: (table: string) => { calls = [["from", table]]; return chain; } }) };
  t.after(() => { delete globals.supabase; });
  const { discussion } = await import(pathToFileURL(join(out, "data.js")).href);

  answer = { data: Array.from({ length: 51 }, (_, i) => ({ id: 100 - i })), error: null };
  const first = await discussion.list("anagram");
  assert.deepEqual([first.posts.length, first.posts.at(-1).id, first.more], [50, 51, true]);
  assert.deepEqual(calls, [["from", "discussion_posts"], ["eq", "challenge_id", "anagram"], ["order", "id", { ascending: false }], ["limit", 51]]);
  answer = { data: [{ id: 50 }], error: null };
  assert.deepEqual(await discussion.list("anagram", 51), { posts: [{ id: 50 }], more: false });
  assert.deepEqual(calls[2], ["lt", "id", 51]);

  answer = { data: { id: 101 }, error: null };
  assert.deepEqual(await discussion.post("anagram", "Hi"), { id: 101 });
  assert.deepEqual(calls[1], ["insert", { challenge_id: "anagram", body: "Hi" }]);
  await discussion.remove(101);
  assert.deepEqual(calls.slice(1), [["delete"], ["eq", "id", 101]]);

  answer = { data: null, error: { code: "42501" } };
  await assert.rejects(discussion.list("anagram"), /isn't responding/);
  await assert.rejects(discussion.post("anagram", "Hi"), /wasn't sent/);
  await assert.rejects(discussion.remove(101), /wasn't deleted/);
  answer = { data: null, error: { code: "PT429" } };
  await assert.rejects(discussion.post("anagram", "Hi"), /5 times in 10 minutes/);
});
