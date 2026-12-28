import { execFile } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Challenge } from "../core/challenges.ts";
import type { Grader, GradeResult, TestFailure } from "../core/contracts.ts";
import { InfrastructureError } from "../core/errors.ts";

const IMAGE_DIR = join(import.meta.dirname, "..", "..", "grader-image");

/** Extra time for the container to start and report, on top of the tests' own limit. */
const CONTAINER_GRACE_MS = 30_000;

/** Docker copies these from the user's Docker config into every container, and proxy URLs can hold passwords. */
const PROXY_ENV = ["HTTP_PROXY", "HTTPS_PROXY", "FTP_PROXY", "ALL_PROXY", "NO_PROXY"].flatMap((name) => [name, name.toLowerCase()]);

/** What `grader-image/grade.py` prints. */
interface Report {
  timedOut: boolean;
  exitCode: number | null;
  collected: number;
  tests: { test: string; passed: boolean; message: string }[];
  importError: string | null;
  log: string;
}

interface DockerOutput {
  code: number | string | null;
  timedOut: boolean;
  stdout: string;
  stderr: string;
}

function docker(args: string[], timeout: number): Promise<DockerOutput> {
  return new Promise((resolve) => {
    execFile("docker", args, { timeout, maxBuffer: 4 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({ code: error ? (error.code ?? null) : 0, timedOut: error?.killed === true, stdout, stderr });
    });
  });
}

export function containerArgs(name: string, image: string, stage: string): string[] {
  return [
    "run", "--rm", "--name", name, "--pull", "never", "--log-driver", "none",
    "--network", "none",
    "--user", "65534:65534",
    "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges",
    "--read-only",
    "--tmpfs", "/tmp:rw,noexec,nosuid,nodev,size=64m,mode=1777",
    "--cpus", "1",
    "--memory", "512m",
    "--memory-swap", "512m",
    "--pids-limit", "64",
    "--ulimit", "nofile=256:256",
    ...PROXY_ENV.flatMap((variable) => ["--env", `${variable}=`]),
    "--mount", `type=bind,source=${join(stage, "solution")},target=/grade/solution,readonly`,
    "--mount", `type=bind,source=${join(stage, "tests")},target=/grade/tests,readonly`,
    image,
  ];
}

/** Copies exactly the two files the container needs, so that no project or home folder is ever mounted. */
function createStage(challenge: Challenge, solution: string): string {
  const stage = realpathSync(mkdtempSync(join(tmpdir(), "spendbench-grade-")));
  for (const dir of ["solution", "tests"]) mkdirSync(join(stage, dir));
  writeFileSync(join(stage, "solution", challenge.entrypoint), solution);
  copyFileSync(join(challenge.graderDir, "test_solution.py"), join(stage, "tests", "test_solution.py"));
  // The container's user is not the owner, so it needs read access whatever the umask.
  for (const dir of ["solution", "tests"]) chmodSync(join(stage, dir), 0o755);
  chmodSync(join(stage, "solution", challenge.entrypoint), 0o644);
  chmodSync(join(stage, "tests", "test_solution.py"), 0o644);
  return stage;
}

function interpret(report: Report, total: number): GradeResult {
  const failures: TestFailure[] = report.tests.filter((t) => !t.passed).map(({ test, message }) => ({ test, message }));
  const passed = report.tests.length - failures.length;
  const missing = total - report.tests.length;

  if (report.collected === 0 && !report.timedOut) {
    // Both a broken solution and broken grading tests stop pytest here. Only the first is the solution's fault.
    return report.importError === null
      ? { status: "error", passed: null, total, failures: [], error: `pytest could not load the grading tests:\n${report.log}` }
      : { status: "graded", passed: 0, total, failures: [{ test: "import solution", message: report.importError }] };
  }
  if (report.collected !== 0 && report.collected !== total) {
    const error = `challenge.json says ${total} tests, but the grader has ${report.collected}`;
    return { status: "error", passed: null, total, failures: [], error };
  }
  if (report.timedOut) {
    failures.push({ test: "time limit", message: `${missing} of ${total} tests did not finish in time` });
    return { status: "timed_out", passed, total, failures };
  }
  if (missing > 0) {
    const reason = report.exitCode === -9 ? "killed, most likely at the memory limit" : `exit code ${report.exitCode}`;
    failures.push({ test: "test process", message: `ended early (${reason}), so ${missing} of ${total} tests did not finish` });
  }
  return { status: "graded", passed, total, failures };
}

export class DockerGrader implements Grader {
  private readonly timeoutMs: number;
  private image: string | undefined;

  constructor(timeoutMs = 10_000) {
    this.timeoutMs = timeoutMs;
  }

  async prepare(): Promise<void> {
    if (this.image) return;
    const server = await docker(["version", "--format", "{{.Server.Version}}"], 15_000);
    if (server.code === "ENOENT") throw new InfrastructureError("Docker is not installed. It is needed for grading.");
    if (server.code !== 0) throw new InfrastructureError("Docker is not running. Start it and try again.");

    // Tagged by content, so changing the image's files triggers a rebuild.
    const hash = createHash("sha256");
    for (const file of ["Dockerfile", "grade.py"]) hash.update(readFileSync(join(IMAGE_DIR, file)));
    const image = `spendbench-grader:${hash.digest("hex").slice(0, 12)}`;
    if ((await docker(["image", "inspect", image], 15_000)).code !== 0) {
      console.error("Building the grader image (first time only)...");
      const build = await docker(["build", "--quiet", "--tag", image, IMAGE_DIR], 600_000);
      if (build.code !== 0) throw new InfrastructureError(`Could not build the grader image:\n${build.stderr.trim().slice(-2000)}`);
    }
    this.image = image;
  }

  async grade(challenge: Challenge, solution: string | null): Promise<GradeResult> {
    const total = challenge.testCount;
    if (solution === null) {
      const failures = [{ test: challenge.entrypoint, message: "no solution file was left in the workspace" }];
      return { status: "graded", passed: 0, total, failures };
    }
    await this.prepare();

    const name = `spendbench-grade-${randomUUID()}`;
    const stage = createStage(challenge, solution);
    try {
      const output = await docker(
        [...containerArgs(name, this.image!, stage), String(this.timeoutMs / 1000), challenge.function],
        this.timeoutMs + CONTAINER_GRACE_MS,
      );
      let report: Report;
      try {
        report = JSON.parse(output.stdout);
      } catch {
        // Stopping the docker command does not stop its container.
        await docker(["rm", "--force", name], 15_000);
        const reason = output.timedOut ? "it stopped responding" : `exit code ${output.code}: ${output.stderr.trim().slice(-2000)}`;
        return { status: "error", passed: null, total, failures: [], error: `The grading container gave no result (${reason})` };
      }
      return interpret(report, total);
    } finally {
      rmSync(stage, { recursive: true, force: true });
    }
  }
}
