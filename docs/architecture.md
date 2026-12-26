# Architecture and plan

AI Arena finds the cheapest model and prompt that solves a challenge. The MVP runs entirely on one machine.

## One attempt

```
challenge + prompt + model
  -> workspace   fresh folder in ~/.arena/runs/<run>/, holding only the task and starter file
  -> Harness     Claude Code or Codex edits solution.py
  -> freeze      copy out solution.py only
  -> Grader      pytest in a locked-down container
  -> ResultStore one SQLite row
```

`arena run` covers everything but the last step today; until then each run is saved as `run.json`. The three capitalised parts are interfaces in
`src/core/contracts.ts`; everything else is a plain function.

| Path | Role | Status |
| --- | --- | --- |
| `src/cli.ts` | Commands and output, no logic | done |
| `src/commands/doctor.ts` | Prerequisite checks | done |
| `src/core/challenges.ts` | Load and validate challenges | done |
| `src/core/contracts.ts` | `Harness`, `Grader`, `ResultStore` | done |
| `src/core/workspace.ts` | Fresh run folder, saving `run.json` and the raw result | done |
| `src/harnesses/claude-code.ts` | Isolated Claude Code session, JSON result | done |
| `src/harnesses/codex.ts` | Isolated Codex session, JSON Lines result | done |
| `src/harnesses/openai-prices.ts` | API prices for estimating the cost of Codex runs | done |
| `src/harnesses/process.ts` | Starting, limiting and stopping an agent tool | done |
| `src/harnesses/index.ts` | Checks that a harness and provider work together | done |
| `src/commands/run.ts` | One-shot attempt, then grading | done |
| `src/graders/docker.ts` | Runs the grading container, interprets its report | done |
| `src/commands/grade.ts` | Grade an existing file, print results | done |
| `grader-image/` | Pinned Python and pytest image, and the in-container runner | done |
| `src/ui/server.ts`, `ui/` | Local, read-only results page | done |
| `src/stores/sqlite.ts` | Results | later |

## Decisions

**Node and dependencies.** Node 22.18+ runs TypeScript directly in development and includes `node:sqlite`, so the
only runtime dependency is `commander`. `node:sqlite` is still marked experimental in Node 22; `ResultStore` keeps it
replaceable.

**Provider and harness.** The *provider* is the service behind the model (`anthropic`, `openai`). The *harness* is the
agent tool that runs it (`claude-code`, `codex`). They are separate because one harness can support several providers, and both affect
results. An unsupported combination is refused before anything runs.

**Isolating Claude Code.** The agent gets Read, Edit, Write and Bash, held in by two separate layers, because Claude
Code's sandbox covers only shell commands:

- *File tools*: `--restricted` confines them to the workspace and ignores personal settings.
- *Shell*: the sandbox has no network and no unsandboxed retries. It cannot read home folders, `/Volumes` or similar
  roots, and the grader folder is denied explicitly in case the repository lives elsewhere. Workspaces sit in the home
  folder so that runs cannot read each other.

Nothing can approve an exception, because permission prompts are denied. MCP servers and skills are off. Only an
allowlist of environment variables is passed on, and login variables are hidden from shell commands. AI Arena never
reads, asks for or stores credentials; Claude Code uses its own login.

**Isolating Codex.** Codex applies one permission profile to both commands and its file editor. It allows system tools,
the workspace and a private temp folder, and nothing else: no home folder, shared temp folder, other runs or network.
The grader folder is also denied explicitly. Personal settings, rules, skills, plugins, MCP servers, web search and
subagents are off. Permission profiles are a beta feature, so three things guard against surprises: a minimum version,
`--strict-config`, which rejects unknown settings, and a check before each run, without a model, that the sandbox
really hides a test file and the grader. Codex starts its file editor from the path it was launched with, so AI Arena
launches the real file rather than a link in the home folder, which the sandbox could not read.

Codex always adds a global `AGENTS.md` to the prompt, and no setting stops it. AI Arena refuses to run while one exists
rather than touch the user's files or copy their login elsewhere.

**Failing safely.** A run is refused if the harness is missing or too old. For Claude Code, it is also refused if the workspace path contains glob
characters, which would lift the read block. `failIfUnavailable` makes Claude Code exit, or refuse each command, when
the sandbox cannot start. Settings managed by an organization take priority over these.

**Limit of the sandbox.** Anthropic documents its sandbox as protection against mistakes, not a security boundary. It suits a
local MVP. Untrusted challenges or a public competition need the agent in a container or VM.

**Metrics.** *User prompts* are counted by AI Arena and are always 1 in one-shot mode. *Agent turns* are Claude Code's
`num_turns`: internal model round trips. Tokens come from `modelUsage`, summed over every model used, because the
simpler `usage` field leaves some requests out. Elapsed time is wall-clock time measured by AI Arena.

A missing metric is `null` and shown as "not reported", never as 0. That includes a failed run whose usage is all
zeros, which Claude Code can produce after a crash, and a cost for a model it has no price for. At the time limit the
agent is interrupted rather than killed, because Claude Code then still reports its metrics.

Codex reports only tokens. It counts cached tokens as input, so they are subtracted to give "input" one meaning
everywhere. The cost is worked out from a dated copy of OpenAI's prices, and each request is kept within the 272,000
tokens those prices cover. The actual model and agent turns are not reported, and nor is anything when a run is
interrupted. Codex cannot stop at a cost, so an explicit `--max-cost` is refused rather than ignored.

**Isolated grading.** Each grading uses a new container with no network, a non-root user, no capabilities, a
read-only filesystem, one CPU, 512 MB of memory and 64 processes. The tests get 10 seconds in total. The container
sees copies of two files, the solution and its tests, mounted read-only from a temp folder. The project, home folder
and Docker socket are never mounted, and the proxy settings Docker would add from the user's configuration are blanked.

**Whose fault is it?** A small runner in the container supervises pytest from outside its process and records each
test as it finishes, so results survive a crash or timeout.

| What happened | Result |
| --- | --- |
| Failed test, import error, crash, out of memory | `graded`; tests that did not pass earn nothing |
| Tests exceed the time limit | `timed_out`; tests that passed before it still count |
| Docker missing, broken grading tests, wrong `test_count`, no report | `error`; no score at all |

Docker is checked before the model runs, so a missing setup does not waste a paid attempt. Failure messages can reveal
the tests, so a future interactive mode must not pass them back to the agent.

**Known limit.** The solution runs in the same Python process as pytest, so malicious code could fake its score or
read the tests. That is acceptable for local use. An online leaderboard would need a separate scoring process.

**Results page.** `arena ui` serves a few static files and reads the saved runs on each load, with no framework or build
step. It listens on 127.0.0.1 only and refuses other host names. Prompts and solutions are untrusted, so the page adds
them as plain text and its security policy blocks anything but its own files. It is a local viewer, not the future
online leaderboard: `ui/mock.js` holds invented players and challenges that preview one, always labelled as demo data.
The page starts no runs. It builds the command to paste into a terminal.

**Scoring.** One test is one point, out of the challenge's `test_count`. The denominator never comes from pytest,
which collects nothing when a solution fails to import. Rank by score, then cost, then time. Cost is an
API-equivalent estimate, even on a subscription, and an unknown cost ranks after every known one.

## Stages

1. **Scaffold** (done): `list`, `show`, `doctor`, contracts.
2. **One-shot runs** (done): workspaces, Claude Code harness, `arena run`.
3. **Grading** (done): grader image, Docker grader, `arena grade`, and grading at the end of `arena run`.
4. **Results** (next): SQLite store replacing `run.json`, `arena results [challenge]` with ranking.

Later, and not designed in detail here:

- **More providers and harnesses**: add a `Harness` implementation to `src/harnesses/index.ts`, listing the providers it
  supports.
- **Interactive mode**: needs its own multi-turn contract next to `Harness`, and a submission count. Workspaces,
  grading and storage are reused.
- **Online leaderboard**: attempts already record challenge version, model, effort, prompt, cost and solution, so a
  server could re-grade them.
