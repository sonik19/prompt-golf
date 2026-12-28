// Text is only ever added as text nodes, never as HTML, because prompts and solutions are untrusted.
import { account, loadData } from "./data.js";

const main = document.querySelector("#main");
const PROVIDERS = { anthropic: "Anthropic", openai: "OpenAI" };
const HARNESSES = { "claude-code": "Claude Code", codex: "Codex" };
const EFFORTS = ["low", "medium", "high", "xhigh", "max"];
/** What each provider offers in the prompt form. `arena run` accepts other models too. */
const CHOICES = {
  anthropic: { harnesses: ["claude-code"], models: ["claude-haiku-5-5", "claude-sonnet-5-6", "claude-opus-5-6", "claude-fable-5-2"] },
  openai: { harnesses: ["codex"], models: ["gpt-6-luna", "gpt-6.1-terra", "gpt-6.2-sol", "gpt-6.3-astra"] },
};
const MODELS = Object.values(CHOICES).flatMap(({ models }) => models);

let data;
let order = "best";
let modelFilter = "";
let board = "";
const filter = { text: "", difficulty: "" };
const draft = { prompt: "Read task.md and implement solution.py.", provider: "anthropic", harness: "claude-code", model: MODELS[0], effort: "low" };

// --- Building blocks ---

function el(tag, props, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props ?? {})) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key === "value") node.value = value;
    else if (value !== undefined && value !== null && value !== false) node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.flat(2).filter((child) => child !== null && child !== undefined && child !== false));
  return node;
}

function svg(viewBox, className, shapes) {
  const make = (tag, attributes) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };
  const root = make("svg", { viewBox, class: className, "aria-hidden": "true" });
  root.append(...shapes.map(([tag, attributes]) => make(tag, attributes)));
  return root;
}

const card = (...children) => el("section", { class: "card" }, ...children);
const muted = (text) => el("span", { class: "muted" }, text);

function select(label, value, options, onchange) {
  const node = el("select", { "aria-label": label, onchange: (event) => onchange(event.target.value) },
    options.map(([key, text]) => el("option", { value: key }, text)));
  node.value = value;
  return node;
}

/** Columns are [label, cell, class]. `rowProps` can make a row a link target or highlight it. */
function table(columns, rows, rowProps = () => ({})) {
  return el("div", { class: "scroll" }, el("table", {},
    el("thead", {}, el("tr", {}, columns.map(([label, , kind]) => el("th", { scope: "col", class: kind }, label)))),
    el("tbody", {}, rows.map((row, i) => el("tr", rowProps(row, i), columns.map(([, cell, kind]) => el("td", { class: kind }, cell(row, i))))))));
}

/** Makes a whole row open a page. The link inside it stays the keyboard and screen reader route. */
const opens = (href) => ({ class: "open", onclick: (event) => { if (!event.target.closest("a")) location.hash = href; } });

function copyButton(text, label = "Copy") {
  const button = el("button", { type: "button" }, label);
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text());
      button.textContent = "Copied";
    } catch {
      button.textContent = "Couldn't copy";
    }
    setTimeout(() => { button.textContent = label; }, 1500);
  });
  return button;
}

const signedOut = () => account !== null && account.user === null;

function signInButton() {
  const button = el("button", { type: "button", class: "primary" }, "Sign in with GitHub");
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      await account.signIn();
    } catch {
      account.error = "Couldn't reach GitHub sign-in. Try again.";
      render();
    }
  });
  return button;
}

/** What to say where there are no results: they are private, so a signed-out visitor cannot tell if there are any. */
const noResults = (text) => el("p", { class: "muted" }, signedOut() ? "Results are private. Sign in to see yours." : text);

const initial = () => (account?.user ? account.user.name[0] : "Y");

function accountArea() {
  if (signedOut()) return signInButton();
  return el("a", { class: "avatar you", href: "#/profile", "aria-label": account ? `Your profile, ${account.user.name}` : "Your profile" }, initial());
}

/** Renders the small part of Markdown that task files use. */
function markdown(source) {
  const inline = (text) => text.split(/(`[^`]+`)/).map((part) => (/^`.+`$/.test(part) ? el("code", {}, part.slice(1, -1)) : part));
  const root = el("div", { class: "prose" });
  const lines = source.trim().split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const item = /^\s*(?:([-*])|\d+\.)\s+(.*)/.exec(line);
    if (line.startsWith("```")) {
      const code = [];
      while (++i < lines.length && !lines[i].startsWith("```")) code.push(lines[i]);
      root.append(el("pre", {}, el("code", {}, code.join("\n"))));
    } else if (item) {
      const tag = item[1] ? "ul" : "ol";
      const last = root.lastElementChild;
      const list = last?.localName === tag ? last : root.appendChild(el(tag));
      list.append(el("li", {}, inline(item[2])));
    } else if (/^#+\s/.test(line)) {
      if (i > 0) root.append(el("h3", {}, inline(line.replace(/^#+\s+/, "")))); // the first heading repeats the page title
    } else if (line.trim()) {
      root.append(el("p", {}, inline(line)));
    }
  }
  return root;
}

// --- Data helpers ---

const NONE = "Not reported";
const number = (value) => value?.toLocaleString("en-US") ?? NONE;
const cost = (value) => (value === null || value === undefined ? NONE : `$${value.toFixed(4)}`);
const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`;
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
const sum = (values) => values.reduce((total, value) => total + value, 0);
const date = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const shortDate = (iso) => new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const capital = (word) => `${word[0].toUpperCase()}${word.slice(1)}`;
/** "claude-haiku-5-5" becomes "Haiku 5.5" and "gpt-6-luna" becomes "GPT-6 Luna". Anything else is shown as it is. */
const modelName = (id) => id
  .replace(/^claude-([a-z]+)-(\d+)-(\d+)$/, (_, name, major, minor) => `${capital(name)} ${major}.${minor}`)
  .replace(/^gpt-([\d.]+)-([a-z]+)$/, (_, version, name) => `GPT-${version} ${capital(name)}`);
const providerName = (id) => PROVIDERS[id] ?? id;
const harnessName = (id) => HARNESSES[id] ?? id;
const modelOf = ({ run, requestedModel }) => (run.models.length ? run.models.map(modelName).join(", ") : `${modelName(requestedModel)} (requested)`);
const challengeOf = (id) => data.challenges.find((c) => c.id === id);
const titleOf = (id) => challengeOf(id)?.title ?? id;
const isSolved = ({ grade }) => grade !== null && grade.passed === grade.total;
const level = (difficulty) => el("span", { class: `level ${difficulty}` }, difficulty);

/** The pack's ranking: score, then estimated cost, then time. Unknown values come last. */
function byRank(a, b) {
  const share = ({ grade }) => (grade && grade.passed !== null ? grade.passed / grade.total : -1);
  const price = ({ run }) => run.estimatedCostUsd ?? Number.MAX_VALUE;
  return share(b) - share(a) || price(a) - price(b) || a.run.durationMs - b.run.durationMs;
}

const attemptsFor = (id) => data.attempts.filter((a) => a.challengeId === id);
const bestFor = (id) => attemptsFor(id).filter((a) => isSolved(a) && a.run.estimatedCostUsd !== null).sort(byRank)[0];

function verdict(attempt) {
  const { grade, run } = attempt;
  if (!grade) return el("span", { class: "muted" }, "Not graded");
  if (grade.status === "error") return el("span", { class: "warn" }, "Grading failed");
  if (isSolved(attempt)) return el("span", { class: "good" }, "Accepted");
  if (grade.status === "timed_out") return el("span", { class: "bad" }, "Tests timed out");
  return el("span", { class: "bad" }, run.status === "timed_out" ? "Agent timed out" : "Wrong answer");
}
const tests = ({ grade }) => (grade && grade.passed !== null ? `${grade.passed}/${grade.total}` : "–");

/** Your best correct run per challenge: [model, effort, estimated cost in USD, seconds]. */
function me() {
  const best = {};
  for (const { id } of data.challenges) {
    const top = bestFor(id);
    if (top) best[id] = [top.run.models[0] ?? top.requestedModel, top.effort ?? "default", top.run.estimatedCostUsd, top.run.durationMs / 1000];
  }
  return { name: "You", me: true, best };
}

// --- Pages ---

function solvedMark(id) {
  const solved = attemptsFor(id).some(isSolved);
  if (!solved && attemptsFor(id).length === 0) return el("span", { class: "muted" }, "–");
  return el("span", { class: solved ? "good" : "warn", title: solved ? "Solved" : "Attempted", role: "img", "aria-label": solved ? "Solved" : "Attempted" },
    svg("0 0 20 20", "mark", solved ? [["path", { d: "M4 10.5l4 4 8-9" }]] : [["circle", { cx: 10, cy: 10, r: 6 }]]));
}

function progressCard() {
  const solved = (list) => list.filter((c) => attemptsFor(c.id).some(isSolved)).length;
  const total = data.challenges.length;
  const length = 2 * Math.PI * 47;
  const done = total ? (solved(data.challenges) / total) * length : 0;
  return card(el("h2", {}, "Your progress"), el("div", { class: "progress" },
    el("div", { class: "ring" },
      svg("0 0 104 104", "", [
        ["circle", { cx: 52, cy: 52, r: 47 }],
        ...(done ? [["circle", { cx: 52, cy: 52, r: 47, "stroke-dasharray": `${done} ${length}` }]] : []),
      ]),
      el("span", {}, el("strong", {}, `${solved(data.challenges)}/${total}`), el("br"), el("span", { class: "muted small" }, "solved"))),
    el("div", { class: "levels" }, ["easy", "medium", "hard"].map((d) => {
      const list = data.challenges.filter((c) => c.difficulty === d);
      return el("div", {}, level(d), el("span", {}, `${solved(list)}/${list.length}`));
    }))));
}

function rankings(challengeId) {
  return [me()]
    .map((player) => {
      const results = challengeId ? [player.best[challengeId]].filter(Boolean) : Object.values(player.best);
      const used = results.map(([model]) => model);
      const favourite = used.sort((a, b) => used.filter((m) => m === b).length - used.filter((m) => m === a).length)[0];
      return { ...player, solved: results.length, cost: sum(results.map((r) => r[2])), time: sum(results.map((r) => r[3])), effort: results[0]?.[1], favourite };
    })
    .filter((player) => player.solved > 0)
    .sort((a, b) => b.solved - a.solved || a.cost - b.cost || a.time - b.time);
}

function leaderboard(challengeId, limit = Infinity) {
  const rows = rankings(challengeId).map((row, i) => ({ ...row, rank: i + 1 }));
  if (rows.length === 0) return noResults("You haven't solved this yet.");
  const columns = [
    ["Rank", (p) => p.rank],
    ["Player", (p) => el("span", { class: "player" },
      el("span", { class: `avatar${p.me ? " you" : ""}`, "aria-hidden": "true" }, p.name[0]),
      p.me ? el("a", { href: "#/profile" }, "You") : p.name)],
    ...(challengeId ? [] : [["Solved", (p) => `${p.solved}/${data.challenges.length}`, "num"]]),
    [challengeId ? "Est. API cost" : "Total est. cost", (p) => cost(p.cost), "num"],
    ["Time", (p) => `${p.time.toFixed(1)}s`, "num"],
    [challengeId ? "Model" : "Main model", (p) => modelName(p.favourite)],
    ...(challengeId ? [["Effort", (p) => p.effort]] : []),
  ];
  return table(columns, rows.slice(0, limit), (p) => (p.me ? { class: "me" } : {}));
}

function challengesPage() {
  const rows = data.challenges.filter((c) =>
    c.title.toLowerCase().includes(filter.text.toLowerCase()) && (!filter.difficulty || c.difficulty === filter.difficulty));
  const columns = [
    ["Status", (c) => solvedMark(c.id)],
    ["Challenge", (c) => el("a", { href: `#/challenge/${c.id}` }, c.title), "title"],
    ["Difficulty", (c) => level(c.difficulty)],
    ["Your best", (c) => { const best = bestFor(c.id); return best ? cost(best.run.estimatedCostUsd) : "–"; }, "num"],
  ];
  const list = el("div", {});
  const search = el("input", { type: "search", placeholder: "Search challenges", "aria-label": "Search challenges", value: filter.text,
    oninput: (event) => { filter.text = event.target.value; render(); const next = document.querySelector("input[type=search]"); next.focus(); next.setSelectionRange(filter.text.length, filter.text.length); } });
  list.append(rows.length
    ? table(columns, rows, (c) => opens(`#/challenge/${c.id}`))
    : el("p", { class: "muted" }, "No challenges match."));

  return el("div", { class: "stack" },
    el("div", {}, el("h1", {}, "Challenges"), el("p", { class: "muted" }, "Solve each one with the cheapest model and prompt you can.")),
    el("div", { class: "columns" },
      card(el("div", { class: "row" }, search,
        select("Difficulty", filter.difficulty, [["", "All difficulties"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]], (v) => { filter.difficulty = v; render(); })), el("br"), list),
      el("div", { class: "stack" }, progressCard(),
        card(el("div", { class: "row apart" }, el("h2", {}, "Leaderboard"), el("a", { href: "#/leaderboard" }, "See all")), el("br"),
          rankings("").length
            ? el("div", { class: "levels" }, rankings("").slice(0, 5).map((p, i) => el("div", {}, el("span", {}, `${i + 1}. ${p.name}`), cost(p.cost))))
            : noResults("You haven't solved a challenge yet.")))));
}

function submissions(attempts, challengeId) {
  const models = [...new Set(attempts.map(modelOf))].sort();
  if (!models.includes(modelFilter)) modelFilter = "";
  const rows = attempts.filter((a) => !modelFilter || modelOf(a) === modelFilter);
  // Costs only compare within a challenge, so the combined view keeps each one's results together.
  const position = (a) => data.challenges.findIndex((c) => c.id === a.challengeId);
  if (order === "best") rows.sort((a, b) => position(a) - position(b) || byRank(a, b));

  if (attempts.length === 0) {
    return el("div", { class: "stack" }, noResults(account
      ? "No submissions yet. To see your runs here, sign in on the command line too: npm run arena -- login"
      : "No submissions yet. Write a prompt and run the command to make your first one."));
  }
  const columns = [
    ["Result", (a) => el("a", { href: `#/run/${a.id}` }, verdict(a))],
    ["Tests", tests, "num"],
    ...(challengeId ? [] : [["Challenge", (a) => titleOf(a.challengeId)]]),
    ...(challengeId ? [] : [["Provider", (a) => providerName(a.provider)], ["Harness", (a) => harnessName(a.harness)]]),
    ["Model", modelOf],
    ["Effort", (a) => a.effort ?? "default"],
    ["Est. API cost", (a) => cost(a.run.estimatedCostUsd), "num"],
    ["Time", (a) => seconds(a.run.durationMs), "num"],
    ...(challengeId ? [] : [["Prompt", (a) => a.prompt, "prompt"]]),
    ["Submitted", (a) => shortDate(a.createdAt)],
  ];
  return el("div", { class: "stack" },
    el("div", { class: "row" },
      select("Sort by", order, [["best", "Correct first, then cheapest"], ["newest", "Newest first"]], (v) => { order = v; render(); }),
      select("Model", modelFilter, [["", "All models"], ...models.map((m) => [m, m])], (v) => { modelFilter = v; render(); })),
    rows.length ? table(columns, rows, (a) => opens(`#/run/${a.id}`)) : null,
    data.unreadable > 0 && el("p", { class: "muted small" }, `${plural(data.unreadable, "run folder")} not shown: still running, stopped early, or unreadable.`));
}

/** Average cost for each model and effort, from your own runs. */
function comparison(attempts) {
  const priced = attempts.filter((a) => a.run.estimatedCostUsd !== null);
  if (priced.length === 0) return el("p", { class: "muted" }, "Run this challenge with a few models or effort levels to compare them here.");
  const listed = (name) => (MODELS.map(modelName).indexOf(name) + 1 || Infinity);
  const models = [...new Set(priced.map(modelOf))].sort((a, b) => (listed(a) === listed(b) ? a.localeCompare(b) : listed(a) - listed(b)));
  const cells = [...EFFORTS, "default"]
    .map((effort) => ({ effort, cells: models.map((m) => {
      const runs = priced.filter((a) => modelOf(a) === m && (a.effort ?? "default") === effort);
      return runs.length ? { runs, passed: runs.filter(isSolved).length, average: sum(runs.map((a) => a.run.estimatedCostUsd)) / runs.length } : null;
    }) }))
    .filter((row) => row.cells.some(Boolean));
  const correct = cells.flatMap((row) => row.cells).filter((c) => c && c.passed === c.runs.length);
  const cheapest = Math.min(...correct.map((c) => c.average));
  return el("div", { class: "stack" },
    el("p", { class: "muted" }, "Average estimated cost per run across all your prompts. The cheapest setup that always passed is highlighted."),
    el("div", { class: "scroll" }, el("table", { class: "matrix" },
      el("thead", {}, el("tr", {}, el("th", { scope: "col" }, "Effort"), models.map((m) => el("th", { scope: "col" }, m)))),
      el("tbody", {}, cells.map((row) => el("tr", {}, el("th", { scope: "row" }, row.effort), row.cells.map((c) =>
        c ? el("td", { class: c.average === cheapest && correct.includes(c) ? "best" : undefined }, el("strong", {}, cost(c.average)),
          el("span", { class: `small ${c.passed === c.runs.length ? "good" : "bad"}` }, `${c.passed} of ${c.runs.length} passed`)) : el("td", { class: "muted" }, "–"))))))));
}

const quote = (text) => `'${text.replaceAll("'", `'\\''`)}'`;

function composer(challenge) {
  const command = () => `npm run arena -- run ${challenge.id} --provider ${draft.provider} --harness ${draft.harness} --model ${draft.model} --effort ${draft.effort} --prompt ${quote(draft.prompt)}`;
  const preview = el("pre", { class: "wrap" }, command());
  const update = (key) => (value) => { draft[key] = value; preview.textContent = command(); };
  const { harnesses, models } = CHOICES[draft.provider];
  const changeProvider = (provider) => {
    Object.assign(draft, { provider, harness: CHOICES[provider].harnesses[0], model: CHOICES[provider].models[0] });
    render();
    document.querySelector('.composer [aria-label="Provider"]')?.focus();
  };
  const latest = attemptsFor(challenge.id)[0];
  return el("div", { class: "pane" }, el("div", { class: "tabs" }, el("h2", {}, "Your prompt")), el("div", { class: "body stack" },
    el("div", { class: "composer" },
      el("div", { class: "pair" },
        el("label", {}, "Provider", select("Provider", draft.provider, Object.keys(CHOICES).map((p) => [p, providerName(p)]), changeProvider)),
        el("label", {}, "Harness", select("Harness", draft.harness, harnesses.map((h) => [h, harnessName(h)]), update("harness"))),
        el("label", {}, "Model", select("Model", draft.model, models.map((m) => [m, modelName(m)]), update("model"))),
        el("label", {}, "Effort", select("Effort", draft.effort, EFFORTS.map((e) => [e, e]), update("effort")))),
      el("label", {}, "Prompt", el("textarea", { spellcheck: "false", value: draft.prompt, oninput: (event) => update("prompt")(event.target.value) })),
      el("p", { class: "muted small" }, "The model gets your exact words, plus task.md and solution.py. Mention task.md so it knows where to look.")),
    el("div", { class: "row apart" }, el("h3", {}, "Run it in your terminal"), copyButton(command, "Copy command")),
    preview,
    latest && el("div", { class: "row apart" }, el("h3", {}, "Latest submission"), el("a", { href: `#/run/${latest.id}` }, "Open")),
    latest && keyStats(latest)));
}

function keyStats(attempt) {
  const { run } = attempt;
  return el("dl", { class: "stats" }, [
    ["Result", verdict(attempt)], ["Tests", tests(attempt)], ["Est. API cost", cost(run.estimatedCostUsd)],
    ["Time", seconds(run.durationMs)], ["Model", modelOf(attempt), "small"], ["Effort", attempt.effort ?? "default", "small"],
  ].map(([label, value, kind]) => el("div", {}, el("dt", {}, label), el("dd", { class: kind }, value))));
}

function challengePage(id, tab = "description") {
  const challenge = challengeOf(id);
  if (!challenge) return missing("This challenge doesn't exist.");
  const attempts = attemptsFor(id);
  const tabs = {
    description: ["Description", () => el("div", { class: "stack" },
      el("div", {}, el("h1", {}, challenge.title),
        el("p", { class: "row muted" }, level(challenge.difficulty), [plural(challenge.testCount, "test"), "Python", `Version ${challenge.version}`].map(muted))),
      markdown(challenge.task))],
    submissions: [`Submissions (${attempts.length})`, () => submissions(attempts, id)],
    compare: ["Compare models", () => comparison(attempts)],
    leaderboard: ["Leaderboard", () => leaderboard(id)],
  };
  const current = Object.hasOwn(tabs, tab) ? tab : "description";
  return el("div", { class: "workspace" },
    el("div", { class: "pane" },
      el("nav", { class: "tabs", "aria-label": "Challenge" }, Object.entries(tabs).map(([key, [label]]) =>
        el("a", { href: `#/challenge/${id}/${key}`, "aria-current": key === current ? "page" : undefined }, label))),
      el("div", { class: "body" }, tabs[current][1]())),
    composer(challenge));
}

function leaderboardPage() {
  return el("div", { class: "stack" },
    el("div", {}, el("h1", {}, "Leaderboard"), el("p", { class: "muted" }, "Most challenges solved, then the lowest total cost of each player's best correct runs.")),
    card(el("div", { class: "row" }, select("Challenge", board, [["", "All challenges"], ...data.challenges.map((c) => [c.id, c.title])], (v) => { board = v; render(); })), el("br"), leaderboard(board)));
}

function profilePage() {
  if (signedOut()) {
    return card(el("h1", {}, "Your profile"), el("br"), el("p", { class: "muted" }, "Sign in to see your results and progress. Other players can't see them."), el("br"), signInButton());
  }
  const graded = data.attempts.filter((a) => a.grade && a.grade.passed !== null);
  const models = [...new Set(graded.map(modelOf))].sort();
  const costs = (list) => list.map((a) => a.run.estimatedCostUsd).filter((c) => c !== null);
  const rate = (list) => (list.length ? `${Math.round((100 * list.filter(isSolved).length) / list.length)}%` : "–");
  return el("div", { class: "stack" },
    el("div", { class: "row" }, el("span", { class: "avatar you big", "aria-hidden": "true" }, initial()),
      el("div", {}, el("h1", {}, account ? account.user.name : "Your profile"),
        el("p", { class: "muted" }, account ? "Signed in with GitHub. Other players can't see your results." : "Everything here comes from your saved runs.")),
      account && el("button", { type: "button", onclick: async () => { await account.signOut(); load(); } }, "Sign out")),
    el("div", { class: "columns" },
      el("div", { class: "stack" },
        card(el("h2", {}, "Overview"), el("dl", { class: "stats" }, [
          ["Submissions", number(data.attempts.length)], ["Pass rate", rate(graded)],
          ["Total est. API cost", cost(sum(costs(data.attempts)))], ["Agent turns", number(sum(data.attempts.map((a) => a.run.agentTurns ?? 0)))],
        ].map(([label, value]) => el("div", {}, el("dt", {}, label), el("dd", {}, value))))),
        card(el("h2", {}, "Models you've used"), models.length
          ? table([
              ["Model", (m) => m.name], ["Runs", (m) => m.runs.length, "num"], ["Pass rate", (m) => rate(m.runs), "num"],
              ["Average est. cost", (m) => (costs(m.runs).length ? cost(sum(costs(m.runs)) / costs(m.runs).length) : NONE), "num"],
            ], models.map((name) => ({ name, runs: graded.filter((a) => modelOf(a) === name) })))
          : el("p", { class: "muted" }, "No graded runs yet."))),
      progressCard()));
}

function runPage(id) {
  const attempt = data.attempts.find((a) => a.id === id);
  if (!attempt) return missing("This submission doesn't exist.");
  const { run, grade } = attempt;
  const facts = [
    ["Run status", { completed: "Completed", failed: "Failed", timed_out: "Timed out" }[run.status] ?? run.status],
    ["Model used", run.models.join(", ") || NONE], ["Model requested", attempt.requestedModel],
    ["Effort requested", attempt.effort ?? "Model default"], ["User prompts", number(attempt.userPrompts)], ["Agent turns", number(run.agentTurns)],
    ["Input tokens", number(run.tokens.input)], ["Output tokens", number(run.tokens.output)],
    ["Cache read tokens", number(run.tokens.cacheRead)], ["Cache write tokens", number(run.tokens.cacheWrite)],
    ["Started", date(attempt.createdAt)], ["Mode", attempt.mode], ["Provider", providerName(attempt.provider)], ["Harness", harnessName(attempt.harness)],
    ["Challenge version", attempt.challengeVersion], ["Run ID", attempt.id],
  ];
  return el("div", { class: "stack" },
    el("p", {}, el("a", { href: `#/challenge/${attempt.challengeId}/submissions` }, `← ${titleOf(attempt.challengeId)}`)),
    card(el("h1", {}, "Submission"),
      run.error && el("p", { class: "bad" }, run.error), el("br"), keyStats(attempt), el("br"),
      el("p", { class: "muted small" }, "Cost is an estimate at API prices, not a subscription charge.")),
    grade?.failures.length ? card(el("h2", {}, "What failed"), el("ul", { class: "failures" }, grade.failures.map((f) => el("li", {}, el("code", {}, f.test), el("br"), muted(f.message))))) : null,
    grade?.error && card(el("h2", {}, "Grading error"), el("pre", { class: "wrap" }, grade.error)),
    card(el("div", { class: "row apart" }, el("h2", {}, "Initial prompt"), copyButton(() => attempt.prompt)), el("br"), el("pre", { class: "wrap" }, attempt.prompt)),
    card(el("div", { class: "row apart" }, el("h2", {}, "Solution"), attempt.solution !== null && copyButton(() => attempt.solution)), el("br"),
      attempt.solution === null ? el("p", { class: "muted" }, "The agent left no solution file.") : el("pre", {}, attempt.solution)),
    card(el("h2", {}, "All metadata"), el("dl", { class: "facts" }, facts.map(([label, value]) => el("div", {}, el("dt", {}, label), el("dd", {}, String(value))))),
      attempt.hasRawResult && [el("br"), el("a", { href: `/raw/${attempt.id}`, target: "_blank" }, "Open Claude Code's unmodified output")]));
}

const missing = (message) => card(el("h1", {}, "Not found"), el("p", {}, message), el("br"), el("a", { href: "#/" }, "Show all challenges"));

// --- Routing ---

function render() {
  const [, kind = "", id = "", tab] = location.hash.split("/");
  const pages = {
    "": challengesPage,
    challenge: () => challengePage(id, tab),
    submissions: () => el("div", { class: "stack" }, el("h1", {}, "Submissions"), card(submissions(data.attempts))),
    leaderboard: leaderboardPage,
    profile: profilePage,
    run: () => runPage(id),
  };
  const section = { challenge: "", run: "submissions" }[kind] ?? kind;
  document.querySelector("#nav").replaceChildren(...[["", "Challenges"], ["submissions", "Submissions"], ["leaderboard", "Leaderboard"]].map(([key, label]) =>
    el("a", { href: `#/${key}`, "aria-current": key === section ? "page" : undefined }, label)));
  document.querySelector("#account").replaceChildren(accountArea());
  main.classList.toggle("wide", kind === "challenge");
  main.replaceChildren(Object.hasOwn(pages, kind) ? pages[kind]() : missing("This page doesn't exist."));
  if (account?.error) main.prepend(el("p", { class: "bad notice", role: "alert" }, account.error));
}

async function load() {
  try {
    data = await loadData();
  } catch (error) {
    return main.replaceChildren(card(el("h1", {}, "Couldn't load the challenges"), el("p", {}, error.message)));
  }
  render();
}

window.addEventListener("hashchange", () => {
  if (!data) return;
  if (account) account.error = null;
  render();
  main.focus({ preventScroll: true });
  scrollTo(0, 0);
});
document.querySelector("#refresh").addEventListener("click", load);
load();
