# Architecture and plan

SpendBench finds the cheapest model and prompt that solves a challenge. Runs and grading happen on one machine; challenges and results are stored in Supabase.

## One attempt

```
challenge + prompt + model
  -> workspace   fresh folder in ~/.spendbench/runs/<run>/, holding only the task and starter file
  -> Harness     Claude Code or Codex edits solution.py
  -> freeze      copy out solution.py only
  -> Grader      pytest in a locked-down container
  -> ResultStore one row in Supabase
  -> check       Jev decides whether the prompt already held the answer
```

Each run is also saved as `run.json`, so a failed upload loses nothing. The three capitalised parts are interfaces in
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
| `src/stores/supabase.ts` | Challenges and results in Supabase | done |
| `src/stores/session.ts` | Signing in with GitHub | done |
| `src/stores/local.ts` | The same from this computer, for `--root` | done |
| `src/ui/export.ts` | Public, static copy of the page | done |
| `supabase/migrations/` | Database schema and access rules | done |
| `supabase/functions/check-prompts/` | Anti-cheat check of saved prompts, using Jev | done |

## Decisions

**Node and dependencies.** Node 22.18+ runs TypeScript directly in development, and Supabase is reached through its REST API
with `fetch`, so the only runtime dependency is `commander`.

**Storage.** Three tables. `challenges` is readable by anyone. `challenge_graders` holds the tests, which signed-in users
can read because grading runs on their own computer. `attempts` holds prompts, solutions and failure messages: a
signed-in user can add rows and read their own. The database sets `user_id` itself, and saved results cannot be changed.
The public key in the code can only read challenges. Publishing challenges takes the secret key, which lives in `.env`
and is denied to agents. For each run, the challenge is downloaded to a temporary folder, which agents are also denied.
`challenges/` and `grader/` in the repository are the source that `spendbench push` publishes.

**Checking prompts.** A prompt that already holds the solution defeats the game. After saving a run, the CLI calls the
`check-prompts` function in Supabase, which reads the attempt as its owner, asks TypeSafe's Jev model four yes-or-no
questions, and saves a verdict in `attempt_checks`. Users can read their verdicts but not write them, and the first
verdict is final. The Jev key is a secret of the function and never reaches a user's computer.

Players can report a disqualification on the hosted site, once per attempt and with an optional note. Reports go to
`attempt_reports`; the database accepts them only from the attempt's owner and only for a `flagged` verdict. Nothing acts
on a report automatically: the project's owner reads them and can correct the verdict in `attempt_checks`.

| Verdict | When | Effect |
| --- | --- | --- |
| `flagged` | Code, complete steps or a disguised solution, at 0.7 or more | Does not count as solved, best or ranked |
| `review` | One of those from 0.3 to 0.7, text aimed at the check itself, or a prompt too long to check | Counts, and says so |
| `clean` | Everything else | Counts |

The thresholds are TypeSafe's suggested starting points and have not been tuned on real prompts. Jev can be influenced
by the text it reads, which is why arguing with the check is a question of its own. A failed check never blocks saving:
the attempt stays unchecked, still counts, and `spendbench check` tries again. The check trusts the prompt that the CLI
uploads, so a modified CLI can hide the real one or skip the check. A public leaderboard must run the agent on a
server, and should rank only checked attempts.

**Discussions.** Each challenge has one on the hosted site, stored in `discussion_posts`. Unlike results, posts are public.
Signed-in users can add posts and delete their own, but not edit them. A trigger sets the author from the identity that
GitHub confirmed, because users can change the name in their own profile data. The same trigger refuses a
sixth post by one user within 10 minutes, counting the posts they have not deleted. Posts are shown as plain text. There
is no moderation screen yet: the project's owner deletes unwanted posts in the table.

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
allowlist of environment variables is passed on, and login variables are hidden from shell commands. SpendBench never
reads, asks for or stores credentials; Claude Code uses its own login.

**Isolating Codex.** Codex applies one permission profile to both commands and its file editor. It allows system tools,
the workspace and a private temp folder, and nothing else: no home folder, shared temp folder, other runs or network.
The grader folder is also denied explicitly. Personal settings, rules, skills, plugins, MCP servers, web search and
subagents are off. Permission profiles are a beta feature, so three things guard against surprises: a minimum version,
`--strict-config`, which rejects unknown settings, and a check before each run, without a model, that the sandbox
really hides a test file and the grader. Codex starts its file editor from the path it was launched with, so SpendBench
launches the real file rather than a link in the home folder, which the sandbox could not read.

Codex always adds a global `AGENTS.md` to the prompt, and no setting stops it. SpendBench refuses to run while one exists
rather than touch the user's files or copy their login elsewhere.

**Failing safely.** A run is refused if the harness is missing or too old. For Claude Code, it is also refused if the workspace path contains glob
characters, which would lift the read block. `failIfUnavailable` makes Claude Code exit, or refuse each command, when
the sandbox cannot start. Settings managed by an organization take priority over these.

**Limit of the sandbox.** Anthropic documents its sandbox as protection against mistakes, not a security boundary. It suits a
local MVP. Untrusted challenges or a public competition need the agent in a container or VM.

**Metrics.** *User prompts* are counted by SpendBench and are always 1 in one-shot mode. *Agent turns* are Claude Code's
`num_turns`: internal model round trips. Tokens come from `modelUsage`, summed over every model used, because the
simpler `usage` field leaves some requests out. Elapsed time is wall-clock time measured by SpendBench.

A missing metric is `null` and shown as "not reported", never as 0. That includes a failed run whose usage is all
zeros, which Claude Code can produce after a crash, and a cost for a model it has no price for. At the time limit the
agent is interrupted rather than killed, because Claude Code then still reports its metrics.

Codex reports only tokens. It counts cached tokens as input, so they are subtracted to give "input" one meaning
everywhere. The cost is worked out from a dated copy of OpenAI's prices, and each request is kept within the 272,000
tokens those prices cover. The actual model is missing from its output, so it is read from Codex's log of the messages
OpenAI sends, which name the model that answered. That log is not a stable interface, so if it changes the model goes
back to "not reported". Agent turns are not reported, and nor are tokens when a run is interrupted. Codex
cannot stop at a cost, so an explicit `--max-cost` is refused rather than ignored.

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

**Results page.** `spendbench ui` serves a few static files and reads the results from Supabase on each load, with no framework or build
step. It listens on 127.0.0.1 only and refuses other host names. Prompts and solutions are untrusted, so the page adds
them as plain text and its security policy blocks anything but its own files. It is a local viewer, not the future
online leaderboard.

**Signing in.** Both the hosted site and the CLI sign in with GitHub through Supabase, using PKCE. `spendbench login` opens the
browser and waits on a random port of 127.0.0.1 for the one-time code. The login is kept in `~/.spendbench/session.json`,
readable only by the user and denied to agents, and is renewed when it expires. On the site, `ui/data-hosted.js` replaces `ui/data.js` there and uses Supabase's client to
sign in with GitHub. The site's address must be in the project's redirect settings, or Supabase sends users elsewhere
afterwards. `spendbench ui` uses the CLI's login.

The page starts no runs. It builds the command to paste into a terminal.

**Scoring.** One test is one point, out of the challenge's `test_count`. The denominator never comes from pytest,
which collects nothing when a solution fails to import. Rank by score, then cost, then time. Cost is an
API-equivalent estimate, even on a subscription, and an unknown cost ranks after every known one.

## Stages

1. **Scaffold** (done): `list`, `show`, `doctor`, contracts.
2. **One-shot runs** (done): workspaces, Claude Code harness, `spendbench run`.
3. **Grading** (done): grader image, Docker grader, `spendbench grade`, and grading at the end of `spendbench run`.
4. **Results** (done): challenges and results in Supabase.
5. **Ranking** (next): `spendbench results [challenge]`.

Later, and not designed in detail here:

- **More providers and harnesses**: add a `Harness` implementation to `src/harnesses/index.ts`, listing the providers it
  supports.
- **Interactive mode**: needs its own multi-turn contract next to `Harness`, and a submission count. Workspaces,
  grading and storage are reused.
- **Online leaderboard**: attempts already record challenge version, model, effort, prompt, cost and solution, so a
  server could re-grade them.
