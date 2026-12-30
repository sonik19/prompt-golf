import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { formatGrade, gradeExitCode } from "../src/commands/grade.ts";
import { listChallenges, loadChallenge, type Challenge } from "../src/core/challenges.ts";
import { InfrastructureError } from "../src/core/errors.ts";
import { DockerGrader } from "../src/graders/docker.ts";

const ROOT = join(import.meta.dirname, "..");
const noDocker = spawnSync("docker", ["version"], { stdio: "ignore" }).status === 0 ? false : "Docker is not running";

const TESTS = `
import pytest
from solution import double

@pytest.mark.parametrize("n", [1, 2, 3])
def test_double(n):
    assert double(n) == n * 2

def test_zero():
    assert double(0) == 0
`;

// A made-up challenge, so that no answers to the real ones are published here.
describe("Docker grader", { skip: noDocker, concurrency: 4 }, () => {
  const grader = new DockerGrader(5_000);
  const root = mkdtempSync(join(tmpdir(), "spendbench-test-"));
  let challenge: Challenge;

  const addChallenge = (id: string, tests: string, testCount = 4): Challenge => {
    mkdirSync(join(root, "challenges", id), { recursive: true });
    mkdirSync(join(root, "grader", id), { recursive: true });
    writeFileSync(join(root, "challenges", id, "challenge.json"), JSON.stringify({
      id, title: id, difficulty: "easy", version: 1, language: "python", entrypoint: "solution.py",
      function: "double", description: "task.md", test_count: testCount,
    }));
    writeFileSync(join(root, "challenges", id, "task.md"), "task");
    writeFileSync(join(root, "challenges", id, "solution.py"), "");
    writeFileSync(join(root, "grader", id, "test_solution.py"), tests);
    return loadChallenge(root, id);
  };

  before(async () => {
    challenge = addChallenge("double", TESTS);
    await grader.prepare();
  });
  after(() => rmSync(root, { recursive: true, force: true }));

  test("scores a correct solution in full", async () => {
    const result = await grader.grade(challenge, "def double(n): return n * 2");
    assert.deepEqual(result, { status: "graded", passed: 4, total: 4, failures: [] });
    assert.equal(gradeExitCode(result), 0);
  });

  test("gives partial credit and says what failed", async () => {
    const result = await grader.grade(challenge, "def double(n): return 4");
    assert.deepEqual([result.status, result.passed, result.failures.length], ["graded", 1, 3]);
    assert.match(formatGrade(result), /1\/4 passed\n {2}FAIL test_double\[1\]: assert 4 == \(1 \* 2\)/);
    assert.equal(gradeExitCode(result), 1);
  });

  for (const [name, source, message] of [
    ["a syntax error", "def double(:", /SyntaxError/],
    ["a missing function", "x = 1", /no attribute 'double'/],
    ["an import that exits", "import os; os._exit(0)", /ended the process/],
  ] as const) {
    test(`scores ${name} as 0, not as a grading error`, async () => {
      const result = await grader.grade(challenge, source);
      assert.deepEqual([result.status, result.passed], ["graded", 0]);
      assert.match(result.failures[0]!.message, message);
    });
  }

  test("scores a missing solution file as 0", async () => {
    assert.equal((await grader.grade(challenge, null)).passed, 0);
  });

  test("keeps results from before an infinite loop", async () => {
    const result = await grader.grade(challenge, "def double(n):\n  while n == 3: pass\n  return n * 2");
    assert.deepEqual([result.status, result.passed], ["timed_out", 2]);
    assert.equal(gradeExitCode(result), 1);
  });

  test("keeps results from before running out of memory", async () => {
    const result = await grader.grade(challenge, "def double(n):\n  if n == 3: x = bytearray(2 * 10**9)\n  return n * 2");
    assert.deepEqual([result.status, result.passed], ["graded", 2]);
    assert.match(result.failures[0]!.message, /memory limit/);
  });

  test("is not confused by a solution that prints", async () => {
    const source = `import os\nos.write(1, b'{"collected": 4}')\ndef double(n):\n  print("{}")\n  return n * 2`;
    assert.equal((await grader.grade(challenge, source)).passed, 4);
  });

  test("reports broken grading tests as a grading error", async () => {
    const good = "def double(n): return n * 2";
    const broken = await grader.grade(addChallenge("broken", "import nonexistent_module"), good);
    assert.deepEqual([broken.status, broken.passed], ["error", null]);
    assert.match(broken.error!, /nonexistent_module/);
    assert.equal(gradeExitCode(broken), 2);

    const miscounted = await grader.grade(addChallenge("miscounted", TESTS, 5), good);
    assert.match(miscounted.error!, /says 5 tests, but the grader has 4/);
  });

  test("isolates the container", async () => {
    process.env.SPENDBENCH_TEST_SECRET = "secret";
    // Each check is a test run inside the container, so a failure names the protection that is missing.
    const probe = addChallenge("probe", `
import os, socket, pytest
from solution import double

def status(key):
    return next(l.split()[1] for l in open("/proc/self/status") if l.startswith(key))

def cgroup(name):
    return open("/sys/fs/cgroup/" + name).read().split()

def test_no_network():
    assert len(open("/proc/net/route").readlines()) <= 1  # header only: no route anywhere
    with pytest.raises(OSError):
        socket.create_connection(("1.1.1.1", 443), timeout=2)

def test_not_root():
    assert os.getuid() == 65534 and os.getgid() == 65534
    assert int(status("CapEff"), 16) == 0 and int(status("CapBnd"), 16) == 0
    assert status("NoNewPrivs") == "1"

@pytest.mark.parametrize("path", ["/x", "/opt/grader/x", "/grade/solution/x", "/grade/tests/x"])
def test_read_only(path):
    with pytest.raises(OSError):
        open(path, "w")

def test_limits():
    assert cgroup("memory.max") == ["536870912"]
    assert cgroup("memory.swap.max") == ["0"]
    assert cgroup("pids.max") == ["64"]
    quota, period = map(int, cgroup("cpu.max"))
    assert quota == period

def test_no_host_access():
    assert not os.path.exists("/var/run/docker.sock")
    assert os.listdir("/home") == []
    assert sorted(os.listdir("/grade")) == ["solution", "tests"]
    assert os.listdir("/grade/solution") == ["solution.py"]
    assert os.listdir("/grade/tests") == ["test_solution.py"]
    mounts = [l.split()[1] for l in open("/proc/mounts")]
    assert not [m for m in mounts if m.startswith(("/Users", "/home", "/Volumes", "/host"))]

def test_no_secrets():
    text = open("/proc/1/environ").read() if os.access("/proc/1/environ", os.R_OK) else ""
    text += repr(dict(os.environ))
    assert "SPENDBENCH_TEST_SECRET" not in text and "http://" not in text
`, 9);
    const result = await grader.grade(probe, "def double(n): return n * 2");
    delete process.env.SPENDBENCH_TEST_SECRET;
    assert.deepEqual(result, { status: "graded", passed: 9, total: 9, failures: [] });
  });

  test("every bundled starter scores 0 out of its full count", async () => {
    // A few at a time. Hundreds of containers at once overload Docker, and it stops responding.
    const waiting = listChallenges(ROOT);
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let c = waiting.shift(); c; c = waiting.shift()) {
        const result = await grader.grade(c, readFileSync(join(c.dir, c.entrypoint), "utf8"));
        assert.deepEqual([c.id, result.status, result.passed, result.failures.length], [c.id, "graded", 0, c.testCount]);
      }
    }));
  });
});

test("a missing Docker is an infrastructure error, not a score", async () => {
  const path = process.env.PATH;
  process.env.PATH = "/nonexistent";
  try {
    await assert.rejects(new DockerGrader().prepare(), InfrastructureError);
  } finally {
    process.env.PATH = path;
  }
});
