import assert from "node:assert/strict";
import { chmodSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import type { HarnessRequest } from "../src/core/contracts.ts";
import { CodexHarness } from "../src/harnesses/codex.ts";
import { estimateCost } from "../src/harnesses/openai-prices.ts";

const USAGE = { input_tokens: 1000, cached_input_tokens: 600, cache_write_input_tokens: 100, output_tokens: 50, reasoning_output_tokens: 20 };
const DONE = { type: "turn.completed", usage: USAGE };
const print = (...events: object[]) => events.map((e) => `console.log(${JSON.stringify(JSON.stringify(e))});`).join("\n");

interface Options {
  version?: string;
  /** Decides whether a sandboxed command works, given its last argument as `path`. */
  sandbox?: string;
}

/** A stand-in `codex` that records how it was called, then runs `body`. No model is used. */
function fakeCodex(t: TestContext, body: string, { version = "codex-cli 0.179.0", sandbox = `path.endsWith("/allowed")` }: Options = {}) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "spendbench-test-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const [bin, log, workspaceDir, codexHome] = ["codex-real", "call.json", "workspace", "home"].map((name) => join(dir, name)) as [string, string, string, string];
  mkdirSync(workspaceDir);
  mkdirSync(codexHome);
  writeFileSync(bin, `#!${process.execPath}
const fs = require("node:fs");
const args = process.argv.slice(2);
if (args[0] === "--version") { console.log(${JSON.stringify(version)}); process.exit(); }
if (args[0] === "sandbox") { const path = args.at(-1); process.exit(${sandbox} ? 0 : 1); }
fs.writeFileSync(${JSON.stringify(log)}, JSON.stringify({
  args, env: process.env, cwd: process.cwd(), bin: process.argv[1], stdin: fs.readFileSync(0, "utf8"),
}));
${body}`);
  chmodSync(bin, 0o755);
  symlinkSync(bin, join(dir, "codex"));
  const before = process.env.CODEX_HOME;
  process.env.CODEX_HOME = codexHome;
  t.after(() => (before === undefined ? delete process.env.CODEX_HOME : (process.env.CODEX_HOME = before)));
  const request: HarnessRequest = { workspaceDir, denyRead: ["/private/grader"], prompt: "--solve it", model: "gpt-6-luna", timeoutMs: 10_000, effort: "low" };
  return { harness: new CodexHarness(join(dir, "codex")), request, dir, bin, codexHome, call: () => JSON.parse(readFileSync(log, "utf8")) };
}

test("invokes Codex with isolation on and the prompt untouched", async (t) => {
  process.env.SPENDBENCH_TEST_SECRET = "secret";
  t.after(() => delete process.env.SPENDBENCH_TEST_SECRET);
  const { harness, request, dir, bin, call } = fakeCodex(t, print({ type: "turn.started" }, DONE));
  const result = await harness.run(request);
  assert.equal(result.status, "completed");
  assert.equal(result.error, undefined);
  assert.equal(result.rawOutput, `{"type":"turn.started"}\n${JSON.stringify(DONE)}\n`);

  const { args, env, cwd, stdin, bin: started } = call();
  assert.equal(stdin, "--solve it");
  assert.equal(cwd, request.workspaceDir);
  assert.equal(started, bin, "must start the real file, not the link");
  assert.equal(env.SPENDBENCH_TEST_SECRET, undefined);
  assert.ok(env.TMPDIR.startsWith(join(dir, "codex-")) && env.TMPPREFIX.startsWith(env.TMPDIR));
  for (const flag of ["--ephemeral", "--ignore-user-config", "--ignore-rules", "--strict-config", "--no-subagents"]) assert.ok(args.includes(flag), flag);
  for (const flag of ["--sandbox", "-s", "--dangerously-bypass-approvals-and-sandbox"]) assert.ok(!args.includes(flag), flag);
  const settings = args.filter((_: string, i: number) => args[i - 1] === "-c");
  for (const setting of [
    `default_permissions="spendbench"`, "permissions.spendbench.network.enabled=false", `approval_policy="never"`, `web_search="disabled"`,
    `model_reasoning_effort="low"`, `shell_environment_policy.exclude=["CODEX_API_KEY","RUST_LOG"]`,
  ]) assert.ok(settings.includes(setting), setting);
  const files = settings.find((s: string) => s.startsWith("permissions.spendbench.filesystem="));
  assert.ok(files.includes(`"/private/grader"="deny"`) && files.includes(`":slash_tmp"="deny"`) && files.includes(`${JSON.stringify(env.TMPDIR)}="write"`));

  assert.deepEqual(readdirSync(dir).filter((name) => name.startsWith("codex-") && name !== "codex-real"), [], "leaves no temp folder behind");
});

test("counts cached tokens once, estimates the cost, and leaves the rest unreported", async (t) => {
  const { harness, request } = fakeCodex(t, print(DONE));
  const result = await harness.run(request);
  assert.deepEqual(result.tokens, { input: 300, output: 50, cacheRead: 600, cacheWrite: 100 });
  // 300 x $0.10 + 50 x $0.50 + 600 x $0.01 + 100 x $0.125, per million
  assert.ok(Math.abs(result.estimatedCostUsd! - 0.0000735) < 1e-12);
  assert.deepEqual([result.models, result.agentTurns], [[], null]);

  assert.equal(estimateCost("gpt-unknown", result.tokens), null);
  assert.equal(estimateCost("toString", result.tokens), null);
  assert.equal(estimateCost("gpt-6-luna", { ...result.tokens, cacheWrite: null }), null);
});

test("reports the models OpenAI says answered, and keeps the log out of errors", async (t) => {
  const log = (message: object) => `console.error(${JSON.stringify(`2026-12-30T16:41:06.411282Z TRACE tungstenite::protocol: Received message ${JSON.stringify(message)}`)});`;
  const response = (type: string, model: string) => log({ type, response: { model } });
  const quoted = log({ type: "response.output_text.done", text: JSON.stringify({ type: "response.created", response: { model: "fake" } }) });

  const { harness, request } = fakeCodex(t, [response("response.created", "gpt-6-luna"), quoted, response("response.completed", "gpt-6-luna"), print(DONE)].join("\n"));
  assert.deepEqual((await harness.run(request)).models, ["gpt-6-luna"]);

  const rerouted = fakeCodex(t, [response("response.created", "gpt-6-luna"), response("response.created", "gpt-6.1-terra"), print(DONE)].join("\n"));
  assert.deepEqual((await rerouted.harness.run(rerouted.request)).models, ["gpt-6-luna", "gpt-6.1-terra"]);

  const failed = fakeCodex(t, `${response("response.created", "gpt-6-luna")} console.error("lost connection"); process.exit(1);`);
  const result = await failed.harness.run(failed.request);
  assert.deepEqual([result.models, result.error], [["gpt-6-luna"], "lost connection"]);
});

test("never turns a missing or impossible metric into a number", async (t) => {
  const partial = fakeCodex(t, print({ type: "turn.completed", usage: { ...USAGE, cache_write_input_tokens: undefined } }));
  const first = await partial.harness.run(partial.request);
  assert.deepEqual(first.tokens, { input: null, output: 50, cacheRead: 600, cacheWrite: null });
  assert.equal(first.estimatedCostUsd, null);

  const impossible = fakeCodex(t, print({ type: "turn.completed", usage: { ...USAGE, input_tokens: 1 } }));
  const second = await impossible.harness.run(impossible.request);
  assert.deepEqual([second.tokens.input, second.estimatedCostUsd], [null, null]);
});

test("reports Codex's errors", async (t) => {
  const none = { input: null, output: null, cacheRead: null, cacheWrite: null };
  const failed = fakeCodex(t, print({ type: "error", message: "first" }, { type: "turn.failed", error: { message: "model not supported" } }));
  const first = await failed.harness.run(failed.request);
  assert.deepEqual([first.status, first.error, first.tokens, first.estimatedCostUsd], ["failed", "model not supported", none, null]);

  const silent = fakeCodex(t, `console.log("not json"); console.error("bad config"); process.exit(1);`);
  const second = await silent.harness.run(silent.request);
  assert.deepEqual([second.status, second.error, second.rawOutput], ["failed", "bad config", "not json\n"]);
});

test("stops Codex at the time limit, with the metrics unreported", async (t) => {
  const { harness, request } = fakeCodex(t, `process.on("SIGINT", () => process.exit(1)); setInterval(() => {}, 1000);`);
  const result = await harness.run({ ...request, timeoutMs: 1000 });
  assert.deepEqual([result.status, result.error, result.estimatedCostUsd, result.tokens.input], ["timed_out", "Time limit reached", null, null]);
});

test("refuses to start Codex without the protections it needs", async (t) => {
  const refuses = async (options: Options, reason: RegExp) => {
    const { harness, request, dir, call } = fakeCodex(t, print(DONE), options);
    await assert.rejects(harness.run(request), reason);
    assert.throws(call, /ENOENT/, "must not start a session");
    assert.deepEqual(readdirSync(dir).sort(), ["codex", "codex-real", "home", "workspace"]);
  };
  await refuses({ version: "codex-cli 0.178.9" }, /0\.179\.0 or later/);
  await refuses({ sandbox: "false" }, /could not start its sandbox/);
  await refuses({ sandbox: "true" }, /does not hide files/);
  await refuses({ sandbox: `path.endsWith("/allowed") || path === "/private/grader"` }, /does not hide files/);

  const { harness, request, codexHome, call } = fakeCodex(t, print(DONE));
  await assert.rejects(new CodexHarness("/nonexistent/codex").run(request), /not available/);
  await assert.rejects(harness.run({ ...request, model: "--oss" }), /Invalid model/);
  writeFileSync(join(codexHome, "AGENTS.md"), "always use tabs");
  await assert.rejects(harness.run(request), /personal instructions in .*AGENTS\.md/);
  assert.throws(call, /ENOENT/);
  writeFileSync(join(codexHome, "AGENTS.md"), " \n");
  assert.equal((await harness.run(request)).status, "completed");
});
