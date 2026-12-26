#!/usr/bin/env node
import { resolve } from "node:path";
import { Command, InvalidArgumentError, Option } from "commander";
import { doctor } from "./commands/doctor.ts";
import { grade } from "./commands/grade.ts";
import { run, type RunOptions } from "./commands/run.ts";
import { listChallenges, loadChallenge, readTask } from "./core/challenges.ts";
import { ArenaError, InfrastructureError } from "./core/errors.ts";
import { startServer } from "./ui/server.ts";
import { DockerGrader } from "./graders/docker.ts";

const program = new Command("arena")
  .description("Find the most cost-effective model and prompt that solves a coding challenge.")
  .version("0.1.0")
  .option("--root <dir>", "folder containing challenges/ and grader/", ".");

const root = () => resolve(program.opts<{ root: string }>().root);

program
  .command("list")
  .description("list available challenges")
  .action(() => {
    const challenges = listChallenges(root());
    const width = Math.max(0, ...challenges.map((c) => c.id.length));
    for (const c of challenges) {
      console.log(`${c.id.padEnd(width)}  ${c.difficulty.padEnd(6)}  ${String(c.testCount).padStart(3)} tests  ${c.title}`);
    }
  });

program
  .command("show")
  .description("print a challenge's task")
  .argument("<challenge>", "challenge id")
  .action((id: string) => console.log(readTask(loadChallenge(root(), id)).trimEnd()));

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
    process.exitCode = await run(loadChallenge(root(), id), new DockerGrader(), options);
  });

program
  .command("grade")
  .description("grade a solution file in an isolated container")
  .argument("<challenge>", "challenge id")
  .argument("<file>", "path to the solution")
  .addHelpText("after", "\nExit codes: 0 all tests passed, 1 some did not, 2 grading itself failed.")
  .action(async (id: string, file: string) => {
    process.exitCode = await grade(loadChallenge(root(), id), new DockerGrader(), file);
  });

program
  .command("ui")
  .description("browse tasks and saved results in your browser")
  .option("--port <number>", "local port", portNumber, 4321)
  .action(async ({ port }: { port: number }) => {
    const { url } = await startServer(root(), port);
    console.log(`AI Arena is running at ${url}\nOnly this computer can open it. Press Ctrl-C to stop.`);
  });

program
  .command("doctor")
  .description("check that Docker and an agent tool are ready")
  .action(() => {
    if (!doctor()) process.exitCode = 1;
  });

try {
  await program.parseAsync();
} catch (error) {
  if (!(error instanceof ArenaError)) throw error;
  console.error(`error: ${error.message}`);
  process.exitCode = error instanceof InfrastructureError ? 2 : 1;
}
