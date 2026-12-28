"""Runs the grading tests against a solution and prints one JSON report.

Started as a script, it supervises pytest in a child process, so a solution that hangs, exits or runs out of
memory cannot take the report down with it. Loaded by that pytest as a plugin, it records each outcome as it
happens, so results from before a crash or timeout survive.
"""
import json
import os
import signal
import subprocess
import sys

RECORD = "/tmp/record.jsonl"
LOG = "/tmp/pytest.log"
IMPORTABLE = "spendbench-importable"


# --- pytest plugin ---

def record(**event):
    with open(RECORD, "a") as file:
        file.write(json.dumps(event) + "\n")


def pytest_collection_finish(session):
    record(collected=len(session.items))


def pytest_runtest_logreport(report):
    if report.when != "call" and not report.failed:
        return
    message = ""
    if report.failed:
        crash = getattr(report.longrepr, "reprcrash", None)
        message = first_line(crash.message if crash else str(report.longrepr))
    record(test=report.nodeid.split("::", 1)[-1][:200], passed=report.passed, message=message)


# --- supervisor ---

def first_line(text):
    return (text.strip().splitlines() or [""])[0][:300]


def start(args, stdout):
    def easiest_to_kill():
        with open("/proc/self/oom_score_adj", "w") as file:
            file.write("1000")

    env = {
        "PATH": os.environ["PATH"],
        "HOME": "/tmp",
        "LANG": "C.UTF-8",
        "PYTHONPATH": "/opt/grader:/grade/solution",
        "PYTHONSAFEPATH": "1",
        "PYTHONDONTWRITEBYTECODE": "1",
        "PYTHONHASHSEED": "0",
    }
    return subprocess.Popen(
        [sys.executable, *args], env=env, stdin=subprocess.DEVNULL, stdout=stdout, stderr=subprocess.STDOUT,
        start_new_session=True, preexec_fn=easiest_to_kill,
    )


def wait(process, timeout):
    """Returns the exit code, or None if the process had to be stopped."""
    try:
        return process.wait(timeout)
    except subprocess.TimeoutExpired:
        os.killpg(process.pid, signal.SIGKILL)
        process.wait()
        return None


def tail(path, size=4000):
    with open(path, "rb") as file:
        file.seek(max(0, os.path.getsize(path) - size))
        return file.read().decode("utf-8", "replace").strip()


def import_error(function, timeout):
    """Says why the tests cannot import the solution, or returns None if they can."""
    path = "/tmp/import.log"
    code = f"import solution; solution.{function}; print({IMPORTABLE!r})"
    with open(path, "wb") as log:
        exit_code = wait(start(["-c", code], log), timeout)
    output = tail(path)
    # A whole line, because tracebacks quote the code above, marker included.
    if IMPORTABLE in output.splitlines():
        return None
    if exit_code is None:
        return "importing solution.py did not finish"
    return first_line(output.splitlines()[-1] if output else f"importing solution.py ended the process (exit code {exit_code})")


def main():
    timeout, function = float(sys.argv[1]), sys.argv[2]
    with open(LOG, "wb") as log:
        exit_code = wait(start([
            "-m", "pytest", "-p", "grade", "-p", "no:cacheprovider", "-c", "/dev/null",
            "--rootdir=/grade/tests", "/grade/tests/test_solution.py",
        ], log), timeout)

    collected, tests = 0, {}
    if os.path.exists(RECORD):
        with open(RECORD) as file:
            for line in file:
                event = json.loads(line)
                if "collected" in event:
                    collected = event["collected"]
                elif tests.get(event["test"], {"passed": True})["passed"]:  # keep the first failure
                    tests[event["test"]] = event

    timed_out = exit_code is None
    print(json.dumps({
        "timedOut": timed_out,
        "exitCode": exit_code,
        "collected": collected,
        "tests": list(tests.values()),
        "importError": import_error(function, 5) if not collected and not timed_out else None,
        "log": tail(LOG),
    }))


if __name__ == "__main__":
    main()
