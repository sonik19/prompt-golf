# Arena · Starter challenge pack v1

Three original, deterministic Python challenges for the first livestream. No answers are bundled.

Each `challenges/<id>/` contains the public task specification, metadata and a starter solution.py. Copy only that folder into a new agent workspace. Keep `grader/<id>/` outside that workspace; these tests are private to the host during the stream (not truly hidden from a person who downloaded this archive). Do not reveal test files to the agent or mount them into the agent's container. The long-term public competition needs independent server verification.

## Grading contract

Use Python 3.11+ and pytest 8+ in a disposable restricted environment. With a trusted local solution, for example:

```bash
PYTHONPATH="$PWD/challenges/latest-render" python -m pytest -q grader/latest-render/test_solution.py
```

For actual generated or otherwise untrusted code, do not run that command on the host. Run tests in a separate no-network container, with the frozen solution and grader mounted read-only, non-root user, no credentials, bounded CPU/memory/processes, and a hard time limit. The grader must be independent of and inaccessible to the agent. In a production competition, arbitrary code could manipulate a same-process pytest grader, so use a hardened independent scoring harness. This pack is for the trusted local demo.

One test case = one point. Score = passed / total. Rank by score, then total estimated API-equivalent cost, then time. Count user submissions separately from internal tool calls. Store task version, model, reasoning effort, cost and tokens. Keep fresh sessions for a fair one-shot contest.

* Latest render wins — Easy, 8 cases.
* The discount engine — Medium, 12 cases.
* Plan under pressure — Hard, 12 cases.

Use two different prompts with identical model/settings first to demonstrate prompt skill, or hold the prompt constant and compare models to demonstrate model efficiency.

## CLI

Requires Node 22.18+ and a signed-in Claude Code 2.1.341+ and Docker, on macOS, Linux or WSL2. See [the architecture and plan](docs/architecture.md) for how it works.

```bash
npm install
npm run arena -- doctor
npm run arena -- list
npm run arena -- show latest-render
npm run arena -- run latest-render --model haiku --prompt "Read task.md and implement solution.py."
npm run arena -- grade latest-render path/to/solution.py
npm run arena -- ui
```

Leave out `--model` or `--prompt` to be asked for them, or use `--prompt-file`. `--provider` is the service behind the model and `--harness` the agent tool that runs it; for now the only choices are the defaults, `anthropic` and `claude-code`. Set the reasoning effort with `--effort low|medium|high|xhigh|max`; it is saved with the run. The prompt is sent exactly as written, so it has to point the model at `task.md`.

Each run is one fresh Claude Code session in a new folder under `~/.arena/runs/`:

- `workspace/` is all the agent sees, and starts with only `task.md` and `solution.py`.
- `run.json` holds your prompt, the solution, the test results and the metrics: actual model, tokens, estimated cost, elapsed time, user prompts and agent turns. `null` means Claude Code did not report a value.
- `raw-result.json` is Claude Code's own output, unmodified.

The cost is an estimate of what the tokens would cost at API prices. It is not a charge to your subscription. Runs use your existing Claude Code login and count against your plan or API account. By default a run stops at an estimated $1 or 10 minutes (`--max-cost`, `--timeout`); spend can slightly pass the cap.

`arena ui` serves a local, read-only site at http://127.0.0.1:4321 with the challenges, your saved runs, a comparison of models and effort levels, a leaderboard and your profile. Your results are real; the other players and the challenges tagged "Demo" are invented, and the **Demo data** switch hides them. Only your computer can reach it. Use `--port` to change the port.

Solutions are graded in a locked-down container with no network access. The first run builds its image, which needs the internet. `run` and `grade` exit with 0 if every test passed, 1 if not, and 2 if grading itself failed, in which case there is no score. Use `run --no-grade` to skip grading.
