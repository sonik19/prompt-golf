#!/usr/bin/env node
import { resolve } from "node:path";
import { Command, InvalidArgumentError, Option } from "commander";
import { doctor } from "./commands/doctor.ts";
import { grade } from "./commands/grade.ts";
import { formatCheck, run, storeAttempt, type RunOptions } from "./commands/run.ts";
import { loadChallenge } from "./core/challenges.ts";
import { SpendBenchError, InfrastructureError } from "./core/errors.ts";
import { loadAttempt } from "./core/workspace.ts";
import { DockerGrader } from "./graders/docker.ts";
import { LocalStore } from "./stores/local.ts";
import { openBrowser, Session } from "./stores/session.ts";
import { SupabaseStore } from "./stores/supabase.ts";
import { startServer } from "./ui/server.ts";

const program = new Command("spendbench")
  .description("Find the most cost-effective model and prompt that solves a coding challenge.")
  .version("0.1.0")
  .option("--root <dir>", "use challenges/ and grader/ in this folder and keep results on this computer, without Supabase");

const root = () => program.opts<{ root?: string }>().root;
const store = () => (root() === undefined ? new SupabaseStore() : new LocalStore(resolve(root()!)));
const challenge = (id: string) => (root() === undefined ? new SupabaseStore().challenge(id) : loadChallenge(resolve(root()!), id));

program
  .command("list")
  .description("list available challenges")
  .action(async () => {
    const challenges = await store().challenges();
    const width = Math.max(0, ...challenges.map((c) => c.id.length));
    for (const c of challenges) {
      console.log(`${c.id.padEnd(width)}  ${c.difficulty.padEnd(6)}  ${String(c.testCount).padStart(3)} tests  ${c.title}`);
    }
  });

program
  .command("show")
  .description("print a challenge's task")
  .argument("<challenge>", "challenge id")
  .action(async (id: string) => {
    const found = (await store().challenges()).find((c) => c.id === id);
    if (!found) throw new SpendBenchError(`Challenge "${id}" not found`);
    console.log(found.task.trimEnd());
  });

const positive = (value: string): number => {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) throw new InvalidArgumentError("Must be a positive number.");
  return number;
};

const portNumber = (value: string): number => {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new InvalidArgumentError("Must be a whole number from 1 to 65535.");
  return port;
};

program
  .command("run")
  .description("run one one-shot attempt in a fresh, sandboxed workspace, then grade it")
  .argument("<challenge>", "challenge id")
  .option("--provider <name>", "service that provides the model: anthropic or openai (default: the harness's own)")
  .option("--harness <name>", "agent tool that runs the model: claude-code or codex (default: the provider's own)")
  .option("-m, --model <model>", "model, such as claude-haiku-5-5 or gpt-6-luna (asked for if omitted)")
  .option("-p, --prompt <text>", "your prompt, sent exactly as written (asked for if omitted)")
  .option("-f, --prompt-file <file>", "read the prompt from a file")
  .addOption(new Option("-e, --effort <level>", "reasoning effort (default: the model's own)").choices(["low", "medium", "high", "xhigh", "max"]))
  .option("--max-cost <usd>", "stop once the estimated cost reaches this (default: 1; claude-code only)", positive)
  .option("--timeout <minutes>", "stop after this long", positive, 10)
  .option("--no-grade", "skip grading, for example when Docker is not available")
  .addHelpText("after", "\nThe workspace contains only task.md and solution.py. Your prompt has to point the model at them.")
  .action(async (id: string, options: RunOptions) => {
    // Getting the challenge needs a login, so a missing one is noticed before the model runs and costs anything.
    process.exitCode = await run(await challenge(id), new DockerGrader(), options, store());
  });

program
  .command("grade")
  .description("grade a solution file in an isolated container")
  .argument("<challenge>", "challenge id")
  .argument("<file>", "path to the solution")
  .addHelpText("after", "\nExit codes: 0 all tests passed, 1 some did not, 2 grading itself failed.")
  .action(async (id: string, file: string) => {
    process.exitCode = await grade(await challenge(id), new DockerGrader(), file);
  });

program
  .command("ui")
  .description("browse the challenges and your results from Supabase in your browser")
  .option("--port <number>", "local port", portNumber, 4321)
  .action(async ({ port }: { port: number }) => {
    if (root() !== undefined) throw new SpendBenchError("The site shows only what is in Supabase, so it doesn't work with --root.");
    const source = new SupabaseStore();
    await source.check();
    const { url } = await startServer(source, port);
    console.log(`SpendBench is running at ${url}\nOnly this computer can open it. Press Ctrl-C to stop.`);
  });

program
  .command("login")
  .description("sign in with GitHub, so that your runs are saved to your account")
  .action(async () => {
    const name = await new Session().signIn((url) => {
      console.log(`Opening GitHub in your browser. If nothing happens, open this address on this computer:\n${url}`);
      openBrowser(url);
    });
    console.log(`Signed in as ${name}.`);
  });

program
  .command("logout")
  .description("sign out on this computer")
  .action(async () => console.log((await new Session().signOut()) ? "Signed out." : "You were not signed in."));

program
  .command("push")
  .description("add or replace the challenges in Supabase with the ones in this folder (needs the secret key)")
  .argument("[folder]", "folder containing challenges/ and grader/", ".")
  .action(async (folder: string) => console.log(`Uploaded ${await new SupabaseStore().push(resolve(folder))} challenges.`));

program
  .command("upload")
  .description("save a run from this computer to your account, for example after a failed upload")
  .argument("<folder>", "the run's folder in ~/.spendbench/runs")
  .action(async (folder: string) => {
    const attempt = loadAttempt(resolve(folder));
    if (await storeAttempt(new SupabaseStore(), attempt, resolve(folder))) console.log(`Uploaded ${attempt.id}.`);
    else process.exitCode = 2;
  });

program
  .command("check")
  .description("have the prompts of your saved runs checked for answers, if that has not happened yet")
  .action(async () => {
    const source = new SupabaseStore();
    let count = 0;
    for (;;) {
      const checks = await source.checkPrompts();
      if (checks.length === 0) break;
      count += checks.length;
      for (const check of checks) console.log(`${check.id}  ${formatCheck(check)}`);
    }
    console.log(count === 0 ? "Every prompt is already checked." : `Checked ${count} ${count === 1 ? "prompt" : "prompts"}.`);
  });

program
  .command("doctor")
  .description("check that Docker, an agent tool and your sign-in are ready")
  .action(async () => {
    if (!doctor()) process.exitCode = 1;
    if (root() !== undefined) return;
    try {
      console.log(`ok    Signed in as ${await new SupabaseStore().check()}`);
    } catch (error) {
      console.log(`FAIL  Signed in\n      ${(error as Error).message}`);
      process.exitCode = 1;
    }
  });

try {
  await program.parseAsync();
} catch (error) {
  if (!(error instanceof SpendBenchError)) throw error;
  console.error(`error: ${error.message}`);
  process.exitCode = error instanceof InfrastructureError ? 2 : 1;
}
