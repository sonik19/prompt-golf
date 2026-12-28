import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { formatAttempt, run } from "../src/commands/run.ts";
import { loadChallenge } from "../src/core/challenges.ts";
import type { Attempt, HarnessRequest } from "../src/core/contracts.ts";
import { createRunFolder, saveAttempt } from "../src/core/workspace.ts";
import { ClaudeCodeHarness } from "../src/harnesses/claude-code.ts";
import { selectHarness } from "../src/harnesses/index.ts";

const ROOT = join(import.meta.dirname, "..");
const SUCCESS = {
  type: "result", subtype: "success", is_error: false, result: "done", total_cost_usd: 0.25, num_turns: 7,
  modelUsage: { "claude-test-1": { costBasis: "list", inputTokens: 1, outputTokens: 2, cacheReadInputTokens: 3, cacheCreationInputTokens: 4 } },
};

function tempDir(t: TestContext): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "spendbench-test-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

/** A stand-in `claude` that records how it was called, then runs `body`. No model is used. */
function fakeClaude(t: TestContext, body: string, version = "2.1.358 (Claude Code)") {
  const dir = tempDir(t);
  const bin = join(dir, "claude");
  const log = join(dir, "call.json");
  writeFileSync(bin, `#!${process.execPath}
const fs = require("node:fs");
if (process.argv[2] === "--version") { console.log(${JSON.stringify(version)}); process.exit(); }
fs.writeFileSync(${JSON.stringify(log)}, JSON.stringify({
  args: process.argv.slice(2), env: process.env, cwd: process.cwd(), stdin: fs.readFileSync(0, "utf8"),
}));
${body}`);
  chmodSync(bin, 0o755);
  const request: HarnessRequest = {
    workspaceDir: dir, denyRead: ["/private/grader"], prompt: "--solve it", model: "haiku", timeoutMs: 10_000, maxCostUsd: 1, effort: "low",
  };
  return { harness: new ClaudeCodeHarness(bin), request, dir, call: () => JSON.parse(readFileSync(log, "utf8")) };
}

const print = (value: unknown) => `console.log(${JSON.stringify(JSON.stringify(value))});`;

test("a workspace holds only the task and starter, and is new each time", (t) => {
  const challenge = loadChallenge(ROOT, "latest-render");
  const runs = tempDir(t);
  const first = createRunFolder(challenge, runs);
  assert.notEqual(createRunFolder(challenge, runs).runDir, first.runDir);
  assert.deepEqual(readdirSync(first.workspaceDir).sort(), ["solution.py", "task.md"]);
});

test("invokes Claude Code with isolation on and the prompt untouched", async (t) => {
  process.env.SPENDBENCH_TEST_SECRET = "secret";
  t.after(() => delete process.env.SPENDBENCH_TEST_SECRET);
  const { harness, request, dir, call } = fakeClaude(t, print(SUCCESS));
  const result = await harness.run(request);
  assert.equal(result.status, "completed");
  assert.deepEqual(result.models, ["claude-test-1"]);
  assert.equal(result.estimatedCostUsd, 0.25);
  assert.equal(result.agentTurns, 7);
  assert.equal(result.rawOutput, `${JSON.stringify(SUCCESS)}\n`);
  assert.deepEqual(result.tokens, { input: 1, output: 2, cacheRead: 3, cacheWrite: 4 });

  const { args, env, cwd, stdin } = call();
  assert.equal(stdin, "--solve it");
  assert.equal(cwd, dir);
  assert.equal(env.SPENDBENCH_TEST_SECRET, undefined);
  for (const flag of ["--restricted", "--strict-mcp-config", "--no-session-persistence"]) assert.ok(args.includes(flag), flag);
  assert.equal(args[args.indexOf("--effort") + 1], "low");
  const { permissions, sandbox } = JSON.parse(args[args.indexOf("--settings") + 1]);
  assert.equal(permissions.blockReadsOutsideWorkingDirectories, true);
  assert.equal(sandbox.enabled, true);
  assert.equal(sandbox.failIfUnavailable, true);
  assert.equal(sandbox.allowUnsandboxedCommands, false);
  assert.deepEqual(sandbox.filesystem.denyRead, ["/private/grader"]);
});

test("reports errors, keeping the cost when known", async (t) => {
  const overBudget = { ...SUCCESS, subtype: "error_max_budget_usd", is_error: true, result: undefined };
  const budget = fakeClaude(t, print(overBudget));
  const first = await budget.harness.run(budget.request);
  assert.deepEqual([first.status, first.estimatedCostUsd, first.error], ["failed", 0.25, "error_max_budget_usd"]);

  const sandbox = fakeClaude(t, `console.error("sandbox unavailable"); process.exit(1);`);
  const second = await sandbox.harness.run(sandbox.request);
  assert.deepEqual([second.status, second.estimatedCostUsd, second.error], ["failed", null, "sandbox unavailable"]);
});

test("adds up models, and never turns a missing metric into zero", async (t) => {
  const run = async (changes: object) => {
    const { harness, request } = fakeClaude(t, print({ ...SUCCESS, ...changes }));
    return harness.run(request);
  };
  const usage = SUCCESS.modelUsage["claude-test-1"];
  const none = { input: null, output: null, cacheRead: null, cacheWrite: null };

  const two = await run({ modelUsage: { a: usage, b: usage } });
  assert.deepEqual([two.models, two.tokens.output], [["a", "b"], 4]);

  const partial = await run({ modelUsage: { a: usage, b: { ...usage, outputTokens: undefined } } });
  assert.deepEqual(partial.tokens, { input: 2, output: null, cacheRead: 6, cacheWrite: 8 });

  const absent = await run({ modelUsage: undefined, total_cost_usd: undefined, num_turns: undefined });
  assert.deepEqual([absent.models, absent.tokens, absent.estimatedCostUsd, absent.agentTurns], [[], none, null, null]);

  const unpriced = await run({ modelUsage: { a: { ...usage, costBasis: "unknown" } } });
  assert.deepEqual([unpriced.estimatedCostUsd, unpriced.tokens.input], [null, 1]);

  const crashed = await run({ subtype: "error_during_execution", is_error: true, total_cost_usd: 0, modelUsage: {} });
  assert.deepEqual([crashed.tokens, crashed.estimatedCostUsd], [none, null]);
});

test("saves and prints an attempt with its gaps visible", (t) => {
  const dir = tempDir(t);
  const attempt: Attempt = {
    id: "x", createdAt: "2026-01-01T00:00:00.000Z", challengeId: "latest-render", challengeVersion: 1, mode: "one-shot",
    provider: "anthropic", harness: "claude-code", requestedModel: "haiku", effort: null, prompt: "p", userPrompts: 1, solution: null, grade: null,
    run: {
      status: "completed", models: ["claude-test-1"], tokens: { input: 1234, output: 0, cacheRead: null, cacheWrite: 5 },
      estimatedCostUsd: 0.25, agentTurns: 7, durationMs: 1500, rawOutput: "raw bytes",
    },
  };
  const text = formatAttempt(attempt);
  assert.match(text, /Model +claude-test-1 \(requested: haiku\)/);
  assert.match(text, /Provider +anthropic\nHarness +claude-code\n/);
  assert.match(text, /Effort +model default/);
  assert.match(formatAttempt({ ...attempt, effort: "high" }), /Effort +high/);
  assert.match(text, /User prompts +1\nAgent turns +7\n/);
  assert.match(text, /Input tokens +1,234\nOutput tokens +0\nCache read +not reported/);
  assert.match(text, /Est\. API cost +\$0\.2500 \(estimate at API prices, not a subscription charge\)/);

  saveAttempt(dir, attempt);
  assert.equal(readFileSync(join(dir, "raw-result.json"), "utf8"), "raw bytes");
  const saved = JSON.parse(readFileSync(join(dir, "run.json"), "utf8"));
  assert.deepEqual([saved.userPrompts, saved.run.agentTurns, saved.run.tokens.cacheRead], [1, 7, null]);
  assert.equal(saved.run.rawOutput, undefined);
});

test("keeps the metrics Claude Code reports when interrupted at the time limit", async (t) => {
  const { harness, request } = fakeClaude(t, `process.on("SIGINT", () => { ${print(SUCCESS)} process.exit(); }); setInterval(() => {}, 1000);`);
  const result = await harness.run({ ...request, timeoutMs: 1000 });
  assert.deepEqual([result.status, result.estimatedCostUsd, result.agentTurns], ["timed_out", 0.25, 7]);
});

test("force-stops a process that ignores the interrupt, leaving metrics unreported", async (t) => {
  const { harness, request } = fakeClaude(t, `process.on("SIGINT", () => {}); setInterval(() => {}, 1000);`);
  const result = await harness.run({ ...request, timeoutMs: 1000 });
  assert.deepEqual([result.status, result.estimatedCostUsd, result.rawOutput], ["timed_out", null, ""]);
});

test("refuses to start without the protections it needs", async (t) => {
  const old = fakeClaude(t, print(SUCCESS), "2.1.340 (Claude Code)");
  await assert.rejects(old.harness.run(old.request), /2\.1\.341 or later/);
  assert.throws(old.call, /ENOENT/);
  await assert.rejects(new ClaudeCodeHarness("/nonexistent/claude").run(old.request), /not available/);

  const ok = fakeClaude(t, print(SUCCESS));
  await assert.rejects(ok.harness.run({ ...ok.request, workspaceDir: "/tmp/a[b]" }), /cannot protect/);
  await assert.rejects(ok.harness.run({ ...ok.request, model: "--bare" }), /Invalid model/);
});

test("accepts only a harness and provider that work together, and fills in the one left out", () => {
  const select = (harness?: string, provider?: string) => {
    const chosen = selectHarness(harness, provider);
    return [chosen.harness.id, chosen.provider];
  };
  assert.deepEqual(select(), ["claude-code", "anthropic"]);
  assert.deepEqual(select("codex"), ["codex", "openai"]);
  assert.deepEqual(select(undefined, "openai"), ["codex", "openai"]);
  assert.deepEqual(select("claude-code", "anthropic"), ["claude-code", "anthropic"]);
  assert.throws(() => select("other"), /Unknown harness "other"\. Available: claude-code, codex/);
  assert.throws(() => select(undefined, "other"), /Unknown provider "other"\. Available: anthropic, openai/);
  assert.throws(() => select("claude-code", "openai"), /does not support provider "openai"\. Available: anthropic/);
});

test("refuses a cost limit the harness cannot enforce", async () => {
  const grader = { prepare: () => assert.fail("must not get this far"), grade: () => assert.fail("must not get this far") };
  const store = { save: () => assert.fail("must not get this far") };
  const options = { harness: "codex", model: "gpt-6-luna", prompt: "p", maxCost: 1, timeout: 1, grade: true };
  await assert.rejects(run(loadChallenge(ROOT, "latest-render"), grader, options, store), /--max-cost would have no effect/);
});
