<img src="docs/logo.svg" alt="SpendBench" width="330">

# SpendBench · Starter challenge pack v1

479 Python challenges: three originals for the first livestream, 127 adapted from [Exercism](https://github.com/exercism/python), 82 from [ClassEval](https://huggingface.co/datasets/FudanSELab/ClassEval) and 267 from [BigCodeBench](https://huggingface.co/datasets/bigcode/bigcodebench) (see [the notices](THIRD_PARTY_NOTICES.md) for licences). No answers are bundled, but the tests and solutions of the adapted ones are public, so a model may have seen them. Prefer the originals for ranked contests.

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

Adapted from Exercism, with rewritten task texts:

* Medium: Bowling score (31 cases), Connect the sides (12), Domino chain (13), Best poker hand (37), IOU ledger API (9), Two buckets (11).
* Hard: Bookshop bundles (20), Tiny Forth (54), Reactive cells (14), Go game parser (23).

Converted by a script:

* Exercism (117): small, clear tasks. The id is the exercise's name, such as `zebra-puzzle`.
* ClassEval (82): write a whole class. Ids start with `class-`.
* BigCodeBench (267): one function that uses Python's standard library, often with files or mocked services. Ids are `bcb-<number>`.

For each of these, the original reference solution passed every test three times in the grading container, and the empty starter file passed none. Tasks that failed this check, or were close to the time limit, were left out. The task texts are mostly the originals and have not been reviewed one by one, so some may be less precise than the others. Difficulty comes from Exercism's own rating and BigCodeBench's "hard" subset; ClassEval has none, so all of its tasks are medium.

Use two different prompts with identical model/settings first to demonstrate prompt skill, or hold the prompt constant and compare models to demonstrate model efficiency.

## CLI

Requires Node 22.18+, Docker, and at least one signed-in agent tool: Claude Code 2.1.341+ or Codex CLI 0.179.0+. Runs on macOS, Linux or WSL2; the Codex sandbox has been tested on macOS only. See [the architecture and plan](docs/architecture.md) for how it works.

### Setup and first run

1. Install the `spendbench` command. Run the same line again later to update it.

   ```bash
   curl -fsSL https://raw.githubusercontent.com/sonik19/spendbench/main/install.sh | sh
   ```

2. Sign in with GitHub, then check that Docker and your agent tool are ready:

   ```bash
   spendbench login
   spendbench doctor
   ```

3. Make your first run, from any folder. It uses your own Claude Code or Codex account.

   ```bash
   spendbench run latest-render --model haiku --prompt "Read task.md and implement solution.py."
   ```

4. See your result:

   ```bash
   spendbench ui
   ```

### Installation details

The installer needs no `sudo`: the app goes in `~/.local/share/spendbench`, with a link at `~/.local/bin/spendbench`. Delete those two to uninstall; your login and runs stay in `~/.spendbench`. If you installed this when it was called AI Arena, the installer replaces the `arena` command and moves `~/.arena` to `~/.spendbench`. In a checkout, `./install.sh` installs that copy instead, without its `.env`.

To work from a checkout without installing, run `npm install` once, then use `npm run spendbench --` in that folder in place of `spendbench`, for example `npm run spendbench -- login`.

### Commands

```bash
spendbench list
spendbench show latest-render
spendbench run latest-render --harness codex --model gpt-6-luna --prompt "Read task.md and implement solution.py."
spendbench grade latest-render path/to/solution.py
```

Challenges and results are stored in Supabase. `login` signs you in with GitHub in your browser, and your runs are then saved to your account, where only you and the project's owner can see them. `run` and `grade` download the challenge and its tests, so they need you to be signed in. `list` and `show` do not, and `logout` signs you out. The login is kept in `~/.spendbench/session.json`. To work without Supabase, put `--root .` before the command: it uses this folder's challenges and keeps results on this computer. The site (`ui`) always reads from Supabase, so it does not show those results.

`challenges/` and `grader/` are where challenges are written. Runs use the versions in Supabase, so publish your changes with `npm run spendbench -- push`. Only the project's owner can do that: it needs the Supabase secret key in `.env` (see `.env.example`), which gives full access to the database, so keep it on your own computer.

After a run is saved, its prompt is checked for answers. The model has to find the solution itself, so a prompt that already holds it, as code, as complete steps or in disguise, is *disqualified*: the result stays in your submissions but does not count. Advice, edge cases and naming an approach are fine. If the check is unsure, it says so and the result counts. To object to a disqualification, open the submission on the site and use *Report this decision*. The report is saved for the project's owner, who can read reports in the `attempt_reports` table; the verdict does not change by itself. If the check could not be made, `spendbench check` makes it later. The check sends your prompt and the challenge's text to [TypeSafe](https://typesafe.ai)'s Jev model. Runs with `--root` are not checked or sent.

### Setting up the prompt check

Only the project's owner needs this, once, from a checkout and in this order. The new site and CLI read the table that the first step creates.

```bash
npx supabase link --project-ref zpqzzkujfukzgzzziiza
npx supabase db push
npx supabase secrets set --env-file <file holding TYPESAFE_API_KEY=...>
npx supabase functions deploy check-prompts
```

Before relying on the thresholds, try them on the real model: with `TYPESAFE_API_KEY` set, `node --test test/check-prompts.test.ts` also classifies a few labelled prompts.

### Options and results

Leave out `--model` or `--prompt` to be asked for them, or use `--prompt-file`. `--provider` is the service behind the model and `--harness` the agent tool that runs it; the choices are `anthropic` with `claude-code` (the default) and `openai` with `codex`. Give either one and the other follows. Set the reasoning effort with `--effort low|medium|high|xhigh|max`; it is saved with the run. The prompt is sent exactly as written, so it has to point the model at `task.md`.

Each run is one fresh agent session. Its result is saved to your account, and its files stay in a new folder under `~/.spendbench/runs/`. If the upload fails, the run is not lost: `spendbench upload <folder>` tries again. The folder holds:

- `workspace/` is all the agent sees, and starts with only `task.md` and `solution.py`.
- `run.json` holds your prompt, the solution, the test results and the metrics: actual model, tokens, estimated cost, elapsed time, user prompts and agent turns. `null` means the harness did not report a value.
- `raw-result.json` is the harness's own output, unmodified. For Codex it holds one JSON event per line.

The cost is an estimate of what the tokens would cost at API prices. It is not a charge to your subscription. Runs use your existing Claude Code or Codex login and count against your plan or API account. By default a run stops after 10 minutes (`--timeout`), and with Claude Code also at an estimated $1 (`--max-cost`); spend can slightly pass the cap.

Codex differs in a few ways:

- It has no cost limit, so `--max-cost` is refused and only `--timeout` stops a run.
- It reports tokens but no cost, so SpendBench estimates the cost from [OpenAI's API prices](https://developers.openai.com/api/docs/pricing) as listed in `src/harnesses/openai-prices.ts`. Other models show no cost.
- It does not report its agent turns, and a run stopped by the time limit reports no tokens or cost.
- It adds a personal `AGENTS.md` in your Codex folder to every prompt. SpendBench refuses to run while there is one, because it would affect your results.

`spendbench ui` serves a local, read-only site at http://127.0.0.1:4321 with the challenges, your runs from Supabase, a comparison of models and effort levels, a leaderboard and your profile. Only your computer can reach it. Use `--port` to change the port.

A public copy is at https://spendbench.dev. It reads the challenges from Supabase, so `push` updates them there at once. Visitors can sign in with GitHub, and see only their own results. Each challenge there has a public discussion: anyone can read it, signed-in users can post under their GitHub name, up to 5 times in 10 minutes, and authors can delete their own posts. The project's owner can delete any post in the `discussion_posts` table. When a new version of the site needs a new table, run `npx supabase db push` before deploying it. To update the page itself, sign in with the Netlify CLI, then:

```bash
npm run build:site
npx netlify-cli deploy --prod --no-build --dir dist/site --site prompt-golf-arena
```

Solutions are graded in a locked-down container with no network access. The first run builds its image, which needs the internet. `run` and `grade` exit with 0 if every test passed, 1 if not, and 2 if grading itself failed, in which case there is no score. Use `run --no-grade` to skip grading.
