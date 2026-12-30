// Text is only ever added as text nodes, never as HTML, because prompts and solutions are untrusted.
import { account, discussion, loadData, reportCheck } from "./data.js";

const main = document.querySelector("#main");
const PROVIDERS = { anthropic: "Anthropic", openai: "OpenAI" };
const HARNESSES = { "claude-code": "Claude Code", codex: "Codex" };
const EFFORTS = ["low", "medium", "high", "xhigh", "max"];
/** What each provider offers in the prompt form. `spendbench run` accepts other models too. */
const CHOICES = {
  anthropic: { harnesses: ["claude-code"], models: ["claude-haiku-5-5", "claude-sonnet-5-6", "claude-opus-5-6", "claude-fable-5-2"] },
  openai: { harnesses: ["codex"], models: ["gpt-6-luna", "gpt-6.1-terra", "gpt-6.2-sol", "gpt-6.3-astra"] },
};
const MODELS = Object.values(CHOICES).flatMap(({ models }) => models);

let data;
let modelFilter = "";
let board = "";
/** Which pane of the workspace a phone shows. */
let view = "task";
/** The command last copied, so the page can say what to do next. */
let copied = null;
const filter = { text: "", difficulty: "" };
const draft = { prompt: "Read task.md and implement solution.py.", provider: "anthropic", harness: "claude-code", model: MODELS[0], effort: "low" };
/** How each submissions table is sorted, by column label. Without a column, the newest come first. */
const sorting = { all: { column: "Date", down: true }, challenge: { column: null, down: false } };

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

/** Shapes are [tag, attributes, text]. Without a label, the drawing is hidden from screen readers. */
function svg(attributes, shapes, label) {
  const make = (tag, props, text = "") => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
    node.textContent = text;
    return node;
  };
  const root = make("svg", { ...attributes, ...(label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" }) });
  root.append(...shapes.map((shape) => make(...shape)));
  return root;
}

const panel = (...children) => el("section", { class: "panel pad stack" }, ...children);
const muted = (text) => el("p", { class: "muted" }, text);
const note = (...children) => el("p", { class: "sm muted" }, ...children);
const bestTag = (text = "Best") => el("span", { class: "best-tag" }, text);
const dots = (count) => Array.from({ length: count }, () => el("i"));

function select(id, value, options, onchange) {
  const node = el("select", { class: "in", id, onchange: (event) => onchange(event.target.value) },
    options.map(([key, text]) => el("option", { value: key }, text)));
  node.value = value;
  return node;
}

/**
 * Columns are { label, cell, kind, width, sortBy, head }. `sortBy` gives the value to sort on, and `head` marks the cell that names the row.
 * `rowProps` can make a row a link target or highlight it.
 */
function table(columns, rows, { name = "", rowProps = () => ({}), sort } = {}) {
  const by = sort && columns.find((column) => column.label === sort.column)?.sortBy;
  const ordered = by ? [...rows].sort((a, b) => compare(by(a), by(b), sort.down)) : rows;
  const heading = ({ label, kind, width, sortBy }) => {
    const sortable = sort && sortBy;
    const direction = sort?.column === label ? (sort.down ? "descending" : "ascending") : "none";
    const onclick = () => {
      Object.assign(sort, { column: label, down: sort.column === label && !sort.down });
      render();
    };
    const node = el("th", { scope: "col", class: kind, "aria-sort": sortable ? direction : undefined },
      sortable ? el("button", { type: "button", class: "sort", id: `sort-${label.replaceAll(" ", "-")}`, onclick }, label) : label);
    if (width) node.style.width = width;
    return node;
  };
  return el("table", { class: `t ${name}` },
    el("thead", {}, el("tr", {}, columns.map(heading))),
    el("tbody", {}, ordered.map((row, i) => el("tr", rowProps(row), columns.map(({ cell, kind, head }) =>
      el(head ? "th" : "td", { class: kind, scope: head ? "row" : undefined }, cell(row, i)))))));
}

/** Orders two values. Ones that were not reported come last either way. */
function compare(a, b, down) {
  if (a === null || b === null) return (a === null) - (b === null);
  const result = typeof a === "string" ? a.localeCompare(b) : a - b;
  return down ? -result : result;
}

/** Makes a whole row open a page. The link inside it stays the keyboard and screen reader route. */
const opens = (href) => ({ class: "open", onclick: (event) => { if (!event.target.closest("a")) location.hash = href; } });

function copyButton(text, label, kind, oncopy) {
  const button = el("button", { type: "button", class: `btn small ${kind}` }, label);
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text());
      button.textContent = "Copied";
      if (oncopy) return oncopy();
    } catch {
      button.textContent = "Couldn't copy";
    }
    setTimeout(() => { button.textContent = label; }, 1500);
  });
  return button;
}

/** A block of code, with a title and a copy button if it has a title. */
function codeBox(text, { title, wrap } = {}) {
  return el("div", { class: "codebox" },
    title && el("div", { class: "codehead" }, title, copyButton(() => text, "Copy", "quiet")),
    el("pre", { class: wrap && "wrap prompt-text", tabindex: "0" }, text));
}

const empty = (title, text, action) => el("div", { class: "empty" }, el("h2", {}, title), el("p", {}, text), action);

function failure(title, text, action) {
  return el("div", { class: "alert", role: "alert" }, el("p", {}, el("strong", {}, title), el("br"), text), action);
}

const signedOut = () => account !== null && account.user === null;

function signInButton(kind = "", label = "Sign in with GitHub") {
  const button = el("button", { type: "button", class: `btn ${kind}` }, label);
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

/** What to show where there are no results: they are private, so a signed-out visitor cannot tell if there are any. */
const noResults = (...content) => (signedOut()
  ? empty("Your submissions are private", "Sign in to see every attempt you've made, with its score and cost.", signInButton())
  : empty(...content));

const playerName = () => (account?.user ? `${account.user.name} (you)` : "You");
const initials = () => (account?.user ? account.user.name.slice(0, 2).toUpperCase() : "Y");

/** The local page has no accounts, so it shows nothing here. */
function accountArea() {
  if (account === null) return [];
  if (signedOut()) return [signInButton("solid-inv small")];
  return [el("a", { class: "avatar", href: "#/profile", "aria-label": `Your profile, ${account.user.name}` }, initials())];
}

/** Renders the small part of Markdown that task files use. */
function markdown(source) {
  const inline = (text) => text.split(/(`[^`]+`)/).map((part) => (/^`.+`$/.test(part) ? el("code", {}, part.slice(1, -1)) : part));
  const root = el("div", { class: "md" });
  const lines = source.trim().split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const item = /^\s*(?:([-*])|\d+\.)\s+(.*)/.exec(line);
    if (line.startsWith("```")) {
      const code = [];
      while (++i < lines.length && !lines[i].startsWith("```")) code.push(lines[i]);
      root.append(codeBox(code.join("\n")));
    } else if (item) {
      const tag = item[1] ? "ul" : "ol";
      const last = root.lastElementChild;
      const list = last?.localName === tag ? last : root.appendChild(el(tag));
      list.append(el("li", {}, inline(item[2])));
    } else if (/^#+\s/.test(line)) {
      if (i > 0) root.append(el("h2", {}, inline(line.replace(/^#+\s+/, "")))); // the first heading repeats the page title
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
const day = (iso) => new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric" });
const capital = (word) => `${word[0].toUpperCase()}${word.slice(1)}`;
/** "claude-haiku-5-5" becomes "Haiku 5.5" and "gpt-6-luna" becomes "GPT-6 Luna". Anything else is shown as it is. */
const modelName = (id) => id
  .replace(/^claude-([a-z]+)-(\d+)-(\d+)$/, (_, name, major, minor) => `${capital(name)} ${major}.${minor}`)
  .replace(/^gpt-([\d.]+)-([a-z]+)$/, (_, version, name) => `GPT-${version} ${capital(name)}`);
const providerName = (id) => PROVIDERS[id] ?? id;
const harnessName = (id) => HARNESSES[id] ?? id;
const modelOf = ({ run, requestedModel }) => (run.models.length ? run.models.map(modelName).join(", ") : `${modelName(requestedModel)} (requested)`);
const effortOf = ({ effort }) => effort ?? "default";
const setupOf = (attempt) => [modelOf(attempt), effortOf(attempt), seconds(attempt.run.durationMs)].join(", ");
const challengeOf = (id) => data.challenges.find((c) => c.id === id);
const titleOf = (id) => challengeOf(id)?.title ?? id;
const passedAll = ({ grade }) => grade !== null && grade.passed === grade.total;
/** The prompt already held the answer, so the attempt counts for nothing. */
const isFlagged = ({ check }) => check?.verdict === "flagged";
const isSolved = (attempt) => passedAll(attempt) && !isFlagged(attempt);
const hasScore = ({ grade }) => grade !== null && grade.passed !== null;
const isRanked = (attempt) => hasScore(attempt) && !isFlagged(attempt);
const CHECKS = { clean: "Passed", review: "Unsure, still counts", flagged: "Disqualified" };
/** Adds up the values that were reported. Null if none were. */
const total = (values) => {
  const reported = values.filter((value) => value !== null);
  return reported.length || !values.length ? sum(reported) : null;
};

/** The pack's ranking: score, then estimated cost, then time. Unknown values come last. */
function byRank(a, b) {
  const share = (attempt) => (hasScore(attempt) ? attempt.grade.passed / attempt.grade.total : -1);
  const price = ({ run }) => run.estimatedCostUsd ?? Number.MAX_VALUE;
  return share(b) - share(a) || price(a) - price(b) || a.run.durationMs - b.run.durationMs;
}

const attemptsFor = (id) => data.attempts.filter((a) => a.challengeId === id);
const bestFor = (id) => attemptsFor(id).filter((a) => isSolved(a) && a.run.estimatedCostUsd !== null).sort(byRank)[0];
const isBest = (attempt) => bestFor(attempt.challengeId) === attempt;

/** Each result has a shape and a word, so it never depends on colour alone. The last part explains it. */
function verdict(attempt) {
  const { grade, run } = attempt;
  if (isFlagged(attempt)) return ["fl", "Disqualified", `${attempt.check.reason} It doesn't count.`];
  if (!grade) return ["ng", "Not graded", "This attempt was never graded."];
  if (grade.status === "error") return ["gf", "Grading failed", "The grader stopped. This says nothing about the solution."];
  if (isSolved(attempt)) return ["ok", "Accepted", isBest(attempt) ? "Your cheapest pass." : "Every test passed."];
  if (grade.status === "timed_out") return ["tt", "Tests timed out", "The solution ran past the time limit."];
  if (run.status === "timed_out") return ["at", "Agent timed out", "The model ran out of time before it finished."];
  return ["wa", "Wrong answer", `${plural(grade.total - grade.passed, "test")} failed. Score ranks before cost.`];
}
const badge = (kind, text) => el("span", { class: `res ${kind}` }, el("i"), text);
const result = (attempt, size = "") => { const [kind, text] = verdict(attempt); return badge(`${kind} ${size}`, text); };
const tests = ({ grade }) => (grade && grade.passed !== null ? `${grade.passed}/${grade.total}` : "–");

const DIFFICULTIES = ["easy", "medium", "hard"];
const level = (difficulty) => el("span", { class: `diff di d${DIFFICULTIES.indexOf(difficulty) + 1}` }, dots(3), capital(difficulty));

/** An estimated cost in a table. */
const price = (value) => el("span", { class: value === null ? "nr" : "cost" }, cost(value));

/** An estimated cost as a row of number plates, for the one score that matters on a screen. Yellow marks the cost to beat. */
function plates(value, kind = "", label = "Estimated API cost") {
  if (value === null) return el("span", { class: "plates blank", role: "img", "aria-label": `${label} not reported` }, el("b", {}, "$"), el("i"), el("b", {}, "."), dots(4));
  return el("span", { class: `plates ${kind}`, role: "img", "aria-label": `${label} ${cost(value)}` },
    [...cost(value)].map((character) => el(/\d/.test(character) ? "i" : "b", {}, character)));
}

// --- Pages ---

/** One segment per challenge, in the order they are listed. */
function progressPanel() {
  const solved = data.challenges.map(({ id }) => attemptsFor(id).some(isSolved));
  const count = solved.filter(Boolean).length;
  const all = solved.length;
  const length = 2 * Math.PI * 62;
  const gap = all > 1 ? 4 : 0;
  const segment = (done, i) => ["circle", {
    cx: 74, cy: 74, r: 62, fill: "none", stroke: done ? "var(--ok)" : "var(--line)", "stroke-width": done ? 14 : 9,
    "stroke-dasharray": `${length / all - gap} ${length}`, transform: `rotate(${-90 + (360 * (i * length / all + gap / 2)) / length} 74 74)`,
  }];
  const first = data.challenges.find((c) => c.difficulty === "easy");
  return panel(el("h2", {}, "Your progress"),
    el("div", { class: "ringrow" },
      svg({ width: 148, height: 148, viewBox: "0 0 148 148" }, [
        ...solved.map(segment),
        ["text", { x: 74, y: 77, "text-anchor": "middle", class: "ring-count" }, `${count}/${all}`],
        ["text", { x: 74, y: 96, "text-anchor": "middle", class: "ring-label" }, "solved"],
      ], `${count} of ${all} challenges solved`),
      el("dl", { class: "split" }, DIFFICULTIES.flatMap((difficulty) => {
        const group = solved.filter((_, i) => data.challenges[i].difficulty === difficulty);
        return [el("dt", {}, level(difficulty)), el("dd", {}, `${group.filter(Boolean).length}/${group.length}`)];
      }))),
    count === 0 && first && el("p", { class: "muted" }, "Nothing solved yet. An easy one is a good first run: ", el("a", { href: `#/challenge/${first.id}` }, first.title), "."));
}

/** Players in order, overall or for one challenge. Only you, because there is no public ranking yet. */
function rankings(challengeId) {
  const results = challengeId
    ? attemptsFor(challengeId).filter(isRanked).sort(byRank).slice(0, 1)
    : data.challenges.map(({ id }) => bestFor(id)).filter(Boolean);
  if (results.length === 0) return [];
  const used = results.map(modelOf);
  const uses = (model) => used.filter((m) => m === model).length;
  return [{
    name: playerName(), me: true, best: results[0], solved: results.filter(isSolved).length, model: [...used].sort((a, b) => uses(b) - uses(a))[0],
    cost: total(results.map((a) => a.run.estimatedCostUsd)), time: seconds(sum(results.map((a) => a.run.durationMs))),
  }];
}

const player = (p) => (p.me ? el("a", { href: "#/profile" }, p.name) : p.name);
const RANK = { label: "Rank", cell: (_, i) => el("span", { class: "rk" }, i + 1) };
const noRank = () => noResults("No ranking yet", "You appear here after your first pass. Pass every test, then bring the cost down.");

function rankTable(rows, challengeId) {
  return table([
    { ...RANK, width: "9%" },
    { label: "Player", cell: player, head: true, width: "29%" },
    challengeId ? { label: "Tests", cell: (p) => tests(p.best), kind: "num", width: "11%" }
      : { label: "Solved", cell: (p) => `${p.solved}/${data.challenges.length}`, kind: "num", width: "11%" },
    { label: challengeId ? "Est. API cost" : "Total est. API cost", cell: (p) => price(p.cost), kind: "num", width: "19%" },
    { label: challengeId ? "Time" : "Total time", cell: (p) => p.time, kind: "num", width: "13%" },
    { label: challengeId ? "Model" : "Main model", cell: (p) => p.model, width: "19%" },
  ], rows, { name: "ranks", rowProps: (p) => ({ class: p.me && "me" }) });
}

/** Your top attempts on the challenge you have tried most, to show how ranking works. Null until there are two to rank. */
function topAttempts() {
  const [ranked] = data.challenges.map(({ id }) => attemptsFor(id).filter(isRanked).sort(byRank)).sort((a, b) => b.length - a.length);
  if (!ranked || ranked.length < 2) return null;
  const { challengeId } = ranked[0];
  return el("div", { class: "stack tight" },
    el("div", { class: "row between" }, el("strong", {}, "How your attempts rank"),
      el("span", { class: "sm" }, el("a", { href: `#/challenge/${challengeId}/submissions` }, titleOf(challengeId)), ", est. API cost")),
    el("ol", { class: "rankex" }, ranked.slice(0, 3).map((a, i) => el("li", {},
      el("span", { class: "r" }, i + 1), el("span", {}, el("strong", {}, `${modelOf(a)}, ${effortOf(a)}`), el("small", {}, `${tests(a)} tests`)),
      plates(a.run.estimatedCostUsd, isBest(a) ? "best" : "")))));
}

function hero() {
  const attempts = topAttempts();
  return el("section", { class: "hero" }, el("div", { class: !attempts && "alone" },
    el("div", { class: "stack" }, el("h1", {}, "Pass every test. Spend the least."),
      el("p", {}, "You don't write the code, an AI model does. Pick the model, write one prompt, and hidden tests grade its single attempt.")),
    attempts));
}

function challengeRow({ id, title, difficulty }) {
  const attempts = attemptsFor(id);
  const solved = attempts.some(isSolved);
  const best = bestFor(id);
  const status = solved ? badge("plain st ok", "Solved") : attempts.length ? badge("plain st tr", "Attempted") : badge("plain st ng", "Not tried");
  const score = best ? plates(best.run.estimatedCostUsd, "flat best", "Your best estimated API cost")
    : attempts.length > 0 && el("span", { class: "muted sm" }, solved ? NONE : "No pass yet");
  return el("li", {}, el("a", { href: `#/challenge/${id}` }, signedOut()
    ? [el("span", { class: "ti" }, title), level(difficulty),
      svg({ width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", "stroke-width": 1.8 }, [["path", { d: "M6 3l5 5-5 5" }]])]
    : [status, el("span", { class: "ti" }, title), level(difficulty), el("span", { class: "co" }, score)]));
}

function leaderboardPanel() {
  const rows = rankings("").slice(0, 5);
  if (rows.length === 0) return panel(el("h2", {}, "Leaderboard"), muted("You appear here after your first pass."));
  return el("section", { class: "panel" },
    el("div", { class: "row between panel-head" }, el("h2", {}, "Leaderboard"), el("a", { class: "sm", href: "#/leaderboard" }, "See all")),
    table([
      { ...RANK, width: "20%" },
      { label: "Player", cell: (p) => [player(p), el("span", { class: "sub" }, `${p.solved} solved`)], head: true, width: "44%" },
      { label: "Total est. cost", cell: (p) => price(p.cost), kind: "num", width: "36%" },
    ], rows, { rowProps: (p) => ({ class: p.me && "me" }) }),
    el("p", { class: "sm muted panel-note" }, "Only you for now. There is no public ranking yet."));
}

function challengesPage() {
  const rows = data.challenges.filter((c) =>
    c.title.toLowerCase().includes(filter.text.trim().toLowerCase()) && (!filter.difficulty || c.difficulty === filter.difficulty));
  const change = (next) => { Object.assign(filter, next); render(); };
  const side = signedOut()
    ? [panel(el("h2", {}, "Your results are private"), muted("Sign in to see which challenges you've solved, your best cost on each, and where you rank."),
        signInButton(), note("Reading the challenges needs no account."))]
    : [progressPanel(), leaderboardPanel()];

  return [hero(), el("div", { class: "page" }, el("div", { class: "side" },
    el("section", { class: "stack", "aria-label": "Challenges" },
      el("div", { class: "row between" }, el("h2", { class: "list-title" }, `${data.challenges.length} Python challenges`),
        data.challenges.some(({ id }) => bestFor(id)) && el("span", { class: "muted sm" }, "Yellow is your best est. API cost")),
      el("div", { class: "bar" },
        el("div", { class: "grow" }, el("input", { class: "in", id: "search", type: "search", placeholder: "Search by title", "aria-label": "Search challenges", value: filter.text,
          oninput: (event) => change({ text: event.target.value }) })),
        el("div", { class: "seg", role: "group", "aria-label": "Difficulty" }, ["", ...DIFFICULTIES].map((difficulty) =>
          el("button", { type: "button", id: `show-${difficulty || "all"}`, "aria-pressed": String(filter.difficulty === difficulty), onclick: () => change({ difficulty }) },
            difficulty ? capital(difficulty) : "All")))),
      el("div", { class: "panel clip" }, rows.length
        ? el("ul", { class: `list ${signedOut() ? "open" : ""}` }, rows.map(challengeRow))
        : empty("No challenges match", "Nothing here fits your search and difficulty together. Search looks at titles only.",
            el("button", { type: "button", class: "btn quiet", onclick: () => { change({ text: "", difficulty: "" }); document.querySelector("#search").focus(); } }, "Clear search and filter")))),
    el("aside", { class: "stack loose" }, side)))];
}

/** Your attempts that match the model filter, and the control that sets it. */
function filterByModel(attempts) {
  const models = [...new Set(attempts.map(modelOf))].sort();
  if (!models.includes(modelFilter)) modelFilter = "";
  return {
    rows: attempts.filter((a) => !modelFilter || modelOf(a) === modelFilter),
    control: [el("label", { class: "lab", for: "model-filter" }, "Model"),
      select("model-filter", modelFilter, [["", "All models"], ...models.map((m) => [m, m])], (v) => { modelFilter = v; render(); })],
  };
}

/** Shown to a signed-in player with no results, who may only be signed in here. */
const signInHint = () => (account ? " To see your runs here, sign in on the command line too: spendbench login" : "");

function submissionsPage() {
  if (data.attempts.length === 0) {
    return el("div", { class: "page" }, el("h1", {}, "Submissions"), el("div", { class: "panel" }, noResults("No submissions yet",
      `Pick a challenge, copy its command and run it in your terminal. The result shows here after a refresh.${signInHint()}`,
      el("a", { class: "btn", href: "#/" }, "Choose a challenge"))));
  }
  const { rows, control } = filterByModel(data.attempts);
  const columns = [
    { label: "Result", cell: (a) => el("a", { class: "cell-link", href: `#/run/${a.id}` }, result(a)), sortBy: (a) => verdict(a)[1], width: "12.5%" },
    { label: "Tests", cell: tests, kind: "num", sortBy: (a) => (hasScore(a) ? a.grade.passed / a.grade.total : null), width: "6%" },
    { label: "Challenge", cell: (a) => el("a", { href: `#/run/${a.id}` }, titleOf(a.challengeId)), head: true, sortBy: (a) => titleOf(a.challengeId), width: "15%" },
    { label: "Est. API cost", cell: (a) => [isBest(a) && bestTag(), price(a.run.estimatedCostUsd)], kind: "num", sortBy: (a) => a.run.estimatedCostUsd, width: "12%" },
    { label: "Time", cell: (a) => seconds(a.run.durationMs), kind: "num", sortBy: (a) => a.run.durationMs, width: "6.5%" },
    { label: "Model and effort", cell: (a) => [el("strong", {}, modelOf(a)), el("span", { class: "sub" }, effortOf(a))], sortBy: modelOf, width: "12.5%" },
    { label: "Provider and harness", cell: (a) => [providerName(a.provider), el("span", { class: "sub" }, harnessName(a.harness))], width: "12.5%" },
    { label: "Prompt", cell: (a) => el("span", { class: "clip2 muted" }, a.prompt), width: "17%" },
    { label: "Date", cell: (a) => day(a.createdAt), kind: "num", sortBy: (a) => a.createdAt, width: "6%" },
  ];
  return el("div", { class: "page all" },
    el("div", { class: "row between" }, el("h1", {}, "Submissions"),
      el("div", { class: "row controls" }, el("span", { class: "muted" }, plural(rows.length, "submission")), control)),
    el("div", { class: "panel wide" }, table(columns, rows, { name: "all", sort: sorting.all, rowProps: (a) => opens(`#/run/${a.id}`) })));
}

function submissionsTab(attempts) {
  if (attempts.length === 0) {
    return noResults("No submissions yet", `Set up a run, copy the command and run it in your terminal. Every attempt is listed here, passed or not.${signInHint()}`);
  }
  const { rows, control } = filterByModel(attempts);
  const columns = [
    { label: "Result", cell: (a) => [el("a", { class: "cell-link", href: `#/run/${a.id}` }, result(a)), el("span", { class: "sub" }, hasScore(a) ? `${tests(a)} tests` : "No score")], width: "32%" },
    { label: "Model", cell: (a) => [el("strong", {}, modelOf(a)), el("span", { class: "sub" }, `${effortOf(a)}, `, el("span", { class: "brk" }, day(a.createdAt)))], width: "30%" },
    { label: "Est. API cost", cell: (a) => [price(a.run.estimatedCostUsd), isBest(a) && el("span", { class: "under" }, bestTag())], kind: "num", sortBy: (a) => a.run.estimatedCostUsd, width: "22%" },
    { label: "Time", cell: (a) => seconds(a.run.durationMs), kind: "num hide-sm", sortBy: (a) => a.run.durationMs, width: "16%" },
  ];
  return el("div", { class: "stack" },
    el("div", { class: "row between" }, el("p", {}, el("strong", {}, plural(rows.length, "submission")), " ", el("span", { class: "muted" }, "on this challenge")),
      el("div", { class: "row controls" }, control)),
    el("div", { class: "panel" }, table(columns, rows, { sort: sorting.challenge, rowProps: (a) => opens(`#/run/${a.id}`) })));
}

function grid(efforts, models, cell) {
  return el("div", { class: "wide" }, el("table", { class: "cmp" },
    el("thead", {}, el("tr", {}, el("th", { scope: "col" }, el("span", { class: "sr" }, "Model")), efforts.map((effort) => el("th", { scope: "col" }, effort)))),
    el("tbody", {}, models.map((model) => el("tr", {}, el("th", { scope: "row" }, model), efforts.map((effort) => cell(model, effort)))))));
}

/** Average cost for each model and effort, from your own runs. */
function compareTab(attempts) {
  const priced = attempts.filter((a) => a.run.estimatedCostUsd !== null);
  if (priced.length === 0) {
    if (signedOut()) return noResults();
    return [empty("Nothing to compare yet", "Each model and effort you try fills one square, with its average cost and how often it passed. Two different setups are enough to start comparing."),
      grid(EFFORTS, MODELS.map(modelName), () => el("td", { class: "none" }))];
  }
  const listed = (name) => (MODELS.map(modelName).indexOf(name) + 1 || Infinity);
  const models = [...new Set(priced.map(modelOf))].sort((a, b) => (listed(a) === listed(b) ? a.localeCompare(b) : listed(a) - listed(b)));
  const efforts = priced.some((a) => a.effort === null) ? [...EFFORTS, "default"] : EFFORTS;
  const setups = models.flatMap((model) => efforts.map((effort) => {
    const runs = priced.filter((a) => modelOf(a) === model && effortOf(a) === effort);
    return { model, effort, runs, passed: runs.filter(isSolved).length, average: sum(runs.map((a) => a.run.estimatedCostUsd)) / runs.length };
  }));
  const winner = setups.filter((s) => s.runs.length > 0 && s.passed === s.runs.length).sort((a, b) => a.average - b.average)[0];
  const passes = ({ passed, runs }) => `${passed} of ${runs.length} passed`;
  const cell = (model, effort) => {
    const setup = setups.find((s) => s.model === model && s.effort === effort);
    const { runs, passed, average } = setup;
    if (runs.length === 0) return el("td", { class: "none" }, "Not tried");
    return el("td", { class: setup === winner ? "win" : passed === runs.length && "all" },
      el("span", { class: "c" }, cost(average)), el("span", { class: "p" }, passes(setup)),
      el("span", { class: "pips", "aria-hidden": "true" }, runs.map((a) => el("i", { class: isSolved(a) && "y" }))));
  };
  return el("div", { class: "stack" },
    winner
      ? el("div", { class: "board pad row between winner" },
          el("div", {}, el("p", { class: "lab" }, "Cheapest setup that always passed"), el("h2", {}, `${winner.model} at ${winner.effort}`),
            note(`${passes(winner)}. Average est. API cost.`)),
          plates(winner.average, "best"))
      : muted("No setup has passed every time yet."),
    grid(efforts, models, cell),
    note("Each cell shows the average est. API cost of your runs, passed or not. A green outline means every run passed; yellow is the cheapest of those."));
}

function leaderboardTab(id) {
  const rows = rankings(id);
  if (rows.length === 0) return noResults("No ranking yet", "Your best attempt appears here once it has a score.");
  return el("div", { class: "stack" },
    muted("Ranked by highest score, then lowest est. API cost, then shortest time."),
    el("div", { class: "panel" }, table([
      { ...RANK, width: "12%" },
      { label: "Player", cell: (p) => [player(p), el("span", { class: "sub" }, `${p.model}, ${effortOf(p.best)}`)], head: true, width: "34%" },
      { label: "Tests", cell: (p) => tests(p.best), kind: "num", width: "16%" },
      { label: "Est. API cost", cell: (p) => price(p.cost), kind: "num", width: "22%" },
      { label: "Time", cell: (p) => p.time, kind: "num", width: "16%" },
    ], rows, { rowProps: (p) => ({ class: p.me && "me" }) })),
    note("There is no public ranking yet, so only your best attempt appears here."));
}

/** Loaded discussions, by challenge: { posts, more, error, busy }. Refreshing the page's results loads them again. */
let talks = {};
/** Unsent posts, by challenge, so that a refresh doesn't lose them. */
const postDrafts = {};

/** Loads the newest posts, or the next older ones, and shows them when they arrive. */
async function loadPosts(id) {
  const talk = talks[id] ??= { posts: [], more: false };
  Object.assign(talk, { busy: true, error: null });
  try {
    const { posts, more } = await discussion.list(id, talk.posts.at(-1)?.id);
    // One posted while this was loading is already there.
    talk.posts.push(...posts.filter(({ id: postId }) => !talk.posts.some((other) => other.id === postId)));
    talk.more = more;
  } catch (error) {
    talk.error = error.message;
  }
  talk.busy = false;
  if (talks[id] === talk) showPosts(id);
}

/** Redraws only the discussion, and only if it is open, so that nothing else on the page moves. */
function showPosts(id) {
  document.querySelector(`#posts-${id}`)?.replaceWith(postList(id));
}

function postItem(id, post) {
  const error = el("p", { class: "form-error", role: "alert" });
  const remove = async (event) => {
    if (!confirm("Delete this post? This can't be undone.")) return;
    const button = event.currentTarget;
    button.disabled = true;
    error.textContent = "";
    try {
      await discussion.remove(post.id);
    } catch (problem) {
      error.textContent = problem.message;
      button.disabled = false;
      return;
    }
    const talk = talks[id];
    if (talk) talk.posts = talk.posts.filter((other) => other.id !== post.id);
    showPosts(id);
    document.getElementById(`posts-${id}`)?.focus({ preventScroll: true });
  };
  const mine = account?.user?.id === post.userId;
  return el("li", {},
    el("div", { class: "row between" },
      el("p", {}, el("strong", {}, post.author), mine && " (you)", " ", el("time", { class: "sm muted", datetime: post.createdAt }, date(post.createdAt))),
      mine && el("button", { type: "button", class: "btn quiet small", "aria-label": `Delete your post from ${date(post.createdAt)}`, onclick: remove }, "Delete")),
    el("p", { class: "post-body" }, post.body), error);
}

function postList(id) {
  const { posts, more, error, busy } = talks[id];
  return el("div", { class: "stack", id: `posts-${id}`, tabindex: "-1" },
    posts.length > 0 && el("ul", { class: "panel posts" }, posts.map((post) => postItem(id, post))),
    error && failure("The discussion didn't load.", error, el("button", { type: "button", class: "btn quiet small", onclick: () => loadMore(id) }, "Try again")),
    busy && el("p", { class: "muted", role: "status" }, "Loading posts…"),
    !busy && !error && posts.length === 0 && empty("No posts yet", "Ask a question, or share what worked for you."),
    !busy && !error && more && el("div", {}, el("button", { type: "button", class: "btn quiet small", onclick: () => loadMore(id) }, "Show older posts")));
}

function loadMore(id) {
  loadPosts(id);
  showPosts(id);
}

function postForm(id) {
  if (signedOut()) return el("div", { class: "row" }, signInButton("small", "Sign in to post"), note("Anyone can read the discussion."));
  const error = el("p", { class: "form-error", role: "alert" });
  const button = el("button", { type: "submit", class: "btn small" }, "Post");
  const send = async (event) => {
    event.preventDefault();
    const body = (postDrafts[id] ?? "").trim();
    if (!body) {
      error.textContent = "Write something first.";
      return;
    }
    button.disabled = true;
    error.textContent = "";
    try {
      const post = await discussion.post(id, body);
      talks[id]?.posts.unshift(post);
    } catch (problem) {
      error.textContent = problem.message;
      button.disabled = false;
      return;
    }
    if ((postDrafts[id] ?? "").trim() === body) delete postDrafts[id];
    render();
    document.querySelector("#post")?.focus({ preventScroll: true });
  };
  return el("form", { class: "stack tight", onsubmit: send },
    el("label", { for: "post" }, el("strong", {}, "Add to the discussion")),
    el("textarea", { class: "in prose", id: "post", rows: "3", maxlength: "4000", "aria-describedby": "post-note", value: postDrafts[id] ?? "", oninput: (event) => { postDrafts[id] = event.target.value; } }),
    el("div", { class: "row between" }, el("p", { class: "sm muted", id: "post-note" }, "Public, with your GitHub name. Please don't post solutions."), button), error);
}

function discussionTab(id) {
  if (!discussion) {
    return empty("The discussion is on spendbench.dev", "Read what other players say about this challenge, and join in.",
      el("a", { class: "btn", href: `https://spendbench.dev/#/challenge/${id}/discussion`, target: "_blank", rel: "noopener" }, "Open the discussion"));
  }
  if (!talks[id]) loadPosts(id);
  return el("div", { class: "stack roomy" }, postForm(id), postList(id));
}

/** Your newest result on this challenge, or what will go there. */
function latestBoard(latest) {
  if (signedOut()) {
    return el("div", { class: "board latest" }, el("h2", {}, "Sign in to see your results"), signInButton("solid-inv"), note("Results are private. Anyone can read the challenges."));
  }
  if (!latest) {
    return el("div", { class: "board latest" }, el("h2", {}, "No attempts yet"),
      el("span", { class: "plates blank", "aria-hidden": "true" }, el("b", {}, "$"), el("i"), el("b", {}, "."), dots(4)),
      note("Your first result goes on this board: tests passed, and what it cost."));
  }
  const best = isBest(latest);
  return el("div", { class: "board latest" },
    el("div", { class: "row" }, result(latest), el("strong", {}, hasScore(latest) ? `${tests(latest)} tests` : "No score")),
    plates(latest.run.estimatedCostUsd, best ? "best" : ""),
    note(best ? "Latest submission, and your cheapest pass. " : `Latest submission. ${verdict(latest)[2]} `,
      latest.run.estimatedCostUsd === null && "Est. API cost not reported. ", `${setupOf(latest)}. `, el("a", { href: `#/run/${latest.id}` }, "See details")));
}

const quote = (text) => `'${text.replaceAll("'", `'\\''`)}'`;

const INSTALL = `curl -fsSL https://raw.githubusercontent.com/sonik19/spendbench/main/install.sh | sh
spendbench login
spendbench doctor`;

/** Whether the install steps are open. Until the player chooses, they are open only if there are no results yet. */
let installOpen;

function installSteps() {
  const details = el("details", { class: "install" },
    el("summary", {}, "First time? Install SpendBench"),
    el("p", { class: "sm muted" }, "You need Node.js 22.18 or later, Docker, and Claude Code or Codex, signed in. These commands install SpendBench, sign you in with GitHub and check that everything is ready."),
    el("div", { class: "codebox" }, el("div", { class: "codehead" }, el("span", {}, "Install and sign in"), copyButton(() => INSTALL, "Copy install commands", "quiet")),
      el("pre", { class: "wrap", tabindex: "0" }, INSTALL)));
  details.open = installOpen ?? data.attempts.length === 0;
  details.firstChild.addEventListener("click", () => { installOpen = !details.open; });
  return details;
}

function composer(challenge) {
  const command = () => [`spendbench run ${challenge.id}`, `--provider ${draft.provider}`, `--harness ${draft.harness}`,
    `--model ${draft.model}`, `--effort ${draft.effort}`, `--prompt ${quote(draft.prompt)}`].join(" \\\n  ");
  const preview = el("pre", { class: "wrap", tabindex: "0" });
  const hint = el("p", { class: "sm muted" });
  const refresh = el("button", { type: "button", id: "refresh-results", onclick: load }, "Refresh results");
  const copy = copyButton(command, "Copy command", "", () => { copied = command(); show(); });
  const show = () => {
    const done = copied === command();
    preview.textContent = command();
    copy.textContent = done ? "Copied" : "Copy command";
    refresh.className = done ? "btn" : "btn quiet";
    hint.textContent = done
      ? "Copied. Paste it into your terminal. When the run finishes there, come back and refresh."
      : "The run happens on your computer. Your result shows here after a refresh.";
  };
  show();
  const update = (key) => (value) => { draft[key] = value; show(); };
  const { harnesses, models } = CHOICES[draft.provider];
  const changeProvider = (provider) => {
    Object.assign(draft, { provider, harness: CHOICES[provider].harnesses[0], model: CHOICES[provider].models[0] });
    render();
  };
  const field = (id, label, value, options, onchange) => el("div", { class: "field" }, el("label", { for: id }, label), select(id, value, options, onchange));
  const step = (number, title, ...children) => el("div", { class: "step" }, el("span", { class: "n", "aria-hidden": "true" }, number), el("div", {}, el("h2", {}, title), ...children));

  return el("section", { class: "right", "aria-label": "Your attempt" },
    latestBoard(attemptsFor(challenge.id)[0]),
    step(1, "Choose the setup", el("div", { class: "four" },
      field("provider", "Provider", draft.provider, Object.keys(CHOICES).map((p) => [p, providerName(p)]), changeProvider),
      field("harness", "Harness", draft.harness, harnesses.map((h) => [h, harnessName(h)]), update("harness")),
      field("model", "Model", draft.model, models.map((m) => [m, modelName(m)]), update("model")),
      field("effort", "Effort", draft.effort, EFFORTS.map((e) => [e, e]), update("effort")))),
    step(2, el("label", { for: "prompt" }, "Write the prompt"),
      el("textarea", { class: "in", id: "prompt", rows: "5", spellcheck: "false", value: draft.prompt, oninput: (event) => update("prompt")(event.target.value) })),
    step(3, "Run it in your terminal",
      installSteps(),
      el("div", { class: "codebox cmd" }, el("div", { class: "codehead" }, el("span", {}, "Command"), copy), preview),
      el("div", { class: "after", "aria-live": "polite" }, hint, refresh)));
}

function challengePage(id, tab) {
  const challenge = challengeOf(id);
  if (!challenge) return missing("This challenge doesn't exist.");
  const attempts = attemptsFor(id);
  const tabs = {
    description: ["Description", () => markdown(challenge.task)],
    submissions: ["Submissions", () => submissionsTab(attempts)],
    compare: ["Compare models", () => compareTab(attempts)],
    leaderboard: ["Leaderboard", () => leaderboardTab(id)],
    discussion: ["Discussion", () => discussionTab(id)],
  };
  const current = Object.hasOwn(tabs, tab ?? "") ? tab : "description";
  const panes = el("div", { class: `panes v-${view}` },
    el("section", { class: "left", "aria-label": "Challenge" },
      el("div", { class: "lefthead" }, el("h1", {}, challenge.title),
        el("div", { class: "meta" }, level(challenge.difficulty),
          [plural(challenge.testCount, "hidden test"), capital(challenge.language), `Version ${challenge.version}`].map((text) => el("span", {}, text))),
        el("nav", { class: "tabs", "aria-label": "Challenge sections" }, Object.entries(tabs).map(([key, [label]]) =>
          el("a", { href: `#/challenge/${id}/${key}`, "aria-current": key === current ? "page" : undefined }, label)))),
      el("div", { class: "tabbody" }, tabs[current][1]())),
    composer(challenge));
  const switches = el("div", { class: "paneswitch" }, [["task", "Challenge"], ["prompt", "Your attempt"]].map(([key, label]) =>
    el("button", { type: "button", "aria-pressed": String(view === key), onclick: (event) => {
      view = key;
      panes.className = `panes v-${key}`;
      panes.scrollTop = 0;
      for (const button of switches.children) button.setAttribute("aria-pressed", String(button === event.currentTarget));
    } }, label)));
  return [panes, switches];
}

function leaderboardPage() {
  const rows = rankings(board);
  const [first] = rows;
  const control = select("board", board, [["", "Overall"], ...data.challenges.map((c) => [c.id, c.title])], (v) => { board = v; render(); });
  control.classList.add("long");
  const summary = (p) => (board
    ? `${tests(p.best)} tests in ${p.time}, with ${p.model} at ${effortOf(p.best)}`
    : `${p.solved} of ${data.challenges.length} solved in ${p.time}, mostly with ${p.model}`);
  return el("div", { class: "page ranks" },
    el("div", { class: "row between" }, el("h1", {}, "Leaderboard"), el("div", { class: "row controls" }, el("label", { class: "lab", for: "board" }, "Show"), control)),
    first
      ? [el("div", { class: "board row between leader" },
          el("div", {}, el("p", { class: "lab" }, rows.length === 1 ? "In first place, and alone for now" : "In first place"), el("h2", {}, first.name), muted(summary(first))),
          el("div", { class: "stack" }, el("span", { class: "lab" }, board ? "Est. API cost" : "Total est. API cost"), plates(first.cost, first.solved ? "best" : ""))),
        el("div", { class: "stack" }, el("div", { class: "panel wide" }, rankTable(rows, board)),
          muted(`There is no public ranking yet, so only you appear here. ${board
            ? "The highest score ranks first, then lowest cost, then shortest time."
            : "Most solved ranks first, then lowest total cost, then shortest time. Totals count your best attempt on each solved challenge."}`))]
      : el("div", { class: "panel" }, noRank()));
}

function profilePage() {
  if (signedOut()) {
    return el("div", { class: "page" }, el("h1", {}, "Your profile"),
      el("div", { class: "panel" }, empty("Your results are private", "Sign in to see your results and progress. Other players can't see them.", signInButton())));
  }
  const { attempts } = data;
  const graded = attempts.filter(hasScore);
  const turns = total(attempts.map((a) => a.run.agentTurns));
  const partial = turns !== null && attempts.some((a) => a.run.agentTurns === null);
  const models = [...new Set(attempts.map(modelOf))]
    .map((name) => ({ name, runs: attempts.filter((a) => modelOf(a) === name) }))
    .sort((a, b) => b.runs.length - a.runs.length || a.name.localeCompare(b.name));
  const reported = (value) => (value === null ? el("span", { class: "nr" }, NONE) : number(value));
  return el("div", { class: "page" },
    el("div", { class: "row between" },
      el("div", { class: "row person" }, account && el("span", { class: "avatar big", "aria-hidden": "true" }, initials()),
        el("div", {}, el("h1", {}, account ? account.user.name : "Your profile"), muted(account ? "Signed in with GitHub" : "Everything here comes from your saved runs."))),
      account && el("button", { type: "button", class: "btn quiet", onclick: async () => { await account.signOut(); load(); } }, "Sign out")),
    el("div", { class: "board totals" }, el("dl", { class: "stats" }, [
      ["Submissions", number(attempts.length)], ["Pass rate", graded.length ? `${Math.round((100 * graded.filter(isSolved).length) / graded.length)}%` : "–"],
      ["Total est. API cost", cost(total(attempts.map((a) => a.run.estimatedCostUsd)))], ["Agent turns", number(turns)],
    ].map(([label, value]) => el("div", {}, el("dt", {}, label), el("dd", {}, value),
      label === "Agent turns" && partial && el("dd", { class: "note" }, "Only runs that report them. Codex doesn't."))))),
    el("div", { class: "side" },
      el("section", { class: "stack" }, el("h2", {}, "Models you've used"), el("div", { class: "panel wide" }, models.length
        ? table([
            { label: "Model", cell: (m) => [m.name, el("span", { class: "sub" }, harnessName(m.runs[0].harness))], head: true, width: "28%" },
            { label: "Submissions", cell: (m) => m.runs.length, kind: "num", width: "17%" },
            { label: "Passed", cell: (m) => `${m.runs.filter(isSolved).length} of ${m.runs.length}`, kind: "num", width: "15%" },
            { label: "Est. API cost", cell: (m) => price(total(m.runs.map((a) => a.run.estimatedCostUsd))), kind: "num", width: "21%" },
            { label: "Agent turns", cell: (m) => reported(total(m.runs.map((a) => a.run.agentTurns))), kind: "num", width: "19%" },
          ], models, { name: "models" })
        : empty("No submissions yet", "The models you run show here, with how often they passed and what they cost.", el("a", { class: "btn", href: "#/" }, "Choose a challenge")))),
      el("aside", {}, progressPanel())));
}

/** How much a best run saved over the cheapest pass before it. */
function gain(attempt) {
  if (!isBest(attempt)) return null;
  const earlier = attemptsFor(attempt.challengeId)
    .filter((a) => isSolved(a) && a.run.estimatedCostUsd !== null && a.createdAt < attempt.createdAt)
    .map((a) => a.run.estimatedCostUsd);
  const previous = Math.min(...earlier);
  const saved = previous - attempt.run.estimatedCostUsd;
  return earlier.length && saved > 0 ? el("p", { class: "gain" }, `${cost(saved)} cheaper than your previous best, ${cost(previous)}.`) : null;
}

/** Unsent notes, by attempt, so that a refresh doesn't lose them. */
const reportNotes = {};

/** Lets a player object to a disqualification. It is saved for the project's owner and changes nothing by itself. */
function reportArea(attempt) {
  if (attempt.report) return note(`You reported this decision on ${date(attempt.report.createdAt)}. The attempt stays disqualified unless the decision is changed.`);
  if (!reportCheck) return note("Is this wrong? ", el("a", { href: `https://spendbench.dev/#/run/${attempt.id}`, target: "_blank", rel: "noopener" }, "Report it on spendbench.dev"));
  const error = el("p", { class: "form-error", role: "alert" });
  const button = el("button", { type: "submit", class: "btn quiet small" }, "Report this decision");
  const send = async (event) => {
    event.preventDefault();
    button.disabled = true;
    error.textContent = "";
    try {
      await reportCheck(attempt.id, (reportNotes[attempt.id] ?? "").trim());
    } catch (problem) {
      error.textContent = problem.message;
      button.disabled = false;
      return;
    }
    delete reportNotes[attempt.id];
    attempt.report = { createdAt: new Date().toISOString() };
    render();
  };
  return el("form", { class: "stack tight", onsubmit: send },
    el("label", { for: "report" }, el("strong", {}, "Is this wrong?"), " ", el("span", { class: "muted" }, "Say why, if you like.")),
    el("textarea", { class: "in", id: "report", rows: "3", maxlength: "2000", value: reportNotes[attempt.id] ?? "", oninput: (event) => { reportNotes[attempt.id] = event.target.value; } }),
    el("div", { class: "row" }, button), error);
}

function runPage(id) {
  const attempt = data.attempts.find((a) => a.id === id);
  if (!attempt) return missing("This submission doesn't exist.");
  const { run, grade } = attempt;
  const scored = hasScore(attempt);
  const missed = scored ? grade.total - grade.passed : 0;
  const best = isBest(attempt);
  const { input, output, cacheRead, cacheWrite } = run.tokens;
  const language = challengeOf(attempt.challengeId)?.language;
  const counts = [input, output, cacheRead, cacheWrite];
  const details = [
    ["Submission", attempt.id], ["Submitted", date(attempt.createdAt)], ["Run status", { completed: "Completed", failed: "Failed", timed_out: "Timed out" }[run.status] ?? run.status],
    ["Mode", attempt.mode], ["Challenge version", attempt.challengeVersion], ["Language", language ? capital(language) : null],
    ["Provider", providerName(attempt.provider)], ["Harness", harnessName(attempt.harness)],
    ["Model used", run.models.join(", ") || null], ["Model requested", attempt.requestedModel], ["Effort", attempt.effort ?? "Model default"],
    ["Input tokens", input], ["Cached input tokens", cacheRead], ["Cache write tokens", cacheWrite], ["Output tokens", output],
    ["Total tokens", counts.includes(null) ? null : sum(counts)], ["User prompts", attempt.userPrompts], ["Agent turns", run.agentTurns],
    ["Agent time", seconds(run.durationMs)], ["Cost basis", "API prices, estimate"],
    ["Prompt check", CHECKS[attempt.check?.verdict] ?? "Not checked"],
  ];
  const section = (title, ...children) => el("section", { class: "stack tight" }, el("h2", {}, title), ...children);

  return el("div", { class: "page" },
    el("div", { class: "board shero" },
      el("div", { class: "stack" },
        el("div", { class: "row" }, result(attempt, "big"), best && bestTag("New best cost")),
        el("h1", {}, titleOf(attempt.challengeId)),
        el("div", { class: "row" }, el("strong", { class: "score" }, scored ? `${tests(attempt)} tests passed` : "No score"),
          scored && el("span", { class: "tests", "aria-hidden": "true" }, dots(grade.passed), Array.from({ length: missed }, () => el("i", { class: "x" })))),
        gain(attempt)),
      el("div", { class: "stack tight" }, el("span", { class: "lab" }, "Est. API cost"), plates(run.estimatedCostUsd, best ? "best hang" : "")),
      el("dl", { class: "facts" }, [["Model", modelOf(attempt)], ["Effort", effortOf(attempt)], ["Time", seconds(run.durationMs)], ["Submitted", date(attempt.createdAt)]]
        .map(([label, value]) => el("div", {}, el("dt", {}, label), el("dd", {}, value))))),
    el("div", { class: "side" },
      el("div", { class: "stack roomy" },
        ["flagged", "review"].includes(attempt.check?.verdict) && failure(isFlagged(attempt) ? "This attempt doesn't count." : "The prompt check was unsure.",
          isFlagged(attempt) ? `${attempt.check.reason} The model has to find the solution itself.` : `${attempt.check.reason} The attempt still counts.`),
        isFlagged(attempt) && reportArea(attempt),
        run.error && failure("The agent reported an error.", run.error),
        missed > 0
          ? el("section", { class: "stack" }, el("h2", {}, `${plural(missed, "test")} did not pass`),
              grade.failures.length > 0 && el("div", { class: "panel" }, el("ul", { class: "fails" }, grade.failures.map((f) =>
                el("li", {}, el("span", { class: "nm" }, f.test), el("pre", { tabindex: "0" }, f.message))))))
          : el("section", { class: "stack snug" }, el("h2", {}, "Tests"), muted(passedAll(attempt) ? `All ${plural(grade.total, "hidden test")} passed.` : verdict(attempt)[2])),
        grade?.error && section("Grading error", codeBox(grade.error, { wrap: true })),
        section("Prompt", codeBox(attempt.prompt, { title: el("span", {}, plural(attempt.prompt.length, "character")), wrap: true })),
        section("Solution", attempt.solution === null ? muted("The agent left no solution file.") : codeBox(attempt.solution, { title: el("span", { class: "mono" }, "solution.py") }))),
      el("aside", { class: "stack" },
        el("a", { class: "btn", href: `#/challenge/${attempt.challengeId}` }, "Try this challenge again"),
        el("section", { class: "panel pad" }, el("h2", { class: "metal-title" }, "Run details"),
          el("dl", { class: "metal" }, details.map(([label, value]) => el("div", {}, el("dt", {}, label),
            el("dd", {}, value === null ? el("span", { class: "nr" }, NONE) : typeof value === "number" ? number(value) : value))))),
        attempt.hasRawResult && el("a", { class: "sm", href: `/raw/${attempt.id}`, target: "_blank" }, `Open ${harnessName(attempt.harness)}'s unmodified output`))));
}

const missing = (message) => el("div", { class: "page" }, el("div", { class: "panel" }, empty("Not found", message, el("a", { class: "btn", href: "#/" }, "Show all challenges"))));

// --- Routing ---

/** Runs `draw`, which replaces the page, and puts the focus and the attempt pane's scroll position back. */
function keepPlace(draw) {
  const { id, selectionStart } = document.activeElement;
  const scrolled = document.querySelector(".right")?.scrollTop ?? 0;
  draw();
  const right = document.querySelector(".right");
  if (right) right.scrollTop = scrolled;
  const next = id && document.getElementById(id);
  if (!next || next === document.activeElement) return;
  next.focus({ preventScroll: true });
  if (typeof selectionStart === "number") next.setSelectionRange(selectionStart, selectionStart);
}

function render() {
  const [, kind = "", id = "", tab] = location.hash.split("/");
  const pages = {
    "": challengesPage,
    challenge: () => challengePage(id, tab),
    submissions: submissionsPage,
    leaderboard: leaderboardPage,
    profile: profilePage,
    run: () => runPage(id),
  };
  const section = { challenge: "", run: "submissions" }[kind] ?? kind;
  const page = Object.hasOwn(pages, kind) ? pages[kind]() : missing("This page doesn't exist.");
  const error = account?.error && el("div", { class: "notice" },
    failure("GitHub sign-in didn't finish.", `${account.error} You can keep reading the challenges.`, signInButton("quiet small", "Sign in again")));
  keepPlace(() => {
    document.querySelector("#nav").replaceChildren(...[["", "Challenges"], ["submissions", "Submissions"], ["leaderboard", "Leaderboard"]].map(([key, label]) =>
      el("a", { href: `#/${key}`, "aria-current": key === section ? "page" : undefined }, label)));
    document.querySelector("#account").replaceChildren(...accountArea());
    document.body.classList.toggle("ws", kind === "challenge" && challengeOf(id) !== undefined);
    main.replaceChildren(...[error, page].flat().filter(Boolean));
    // The tabs don't all fit on a phone, so scroll sideways to the open one.
    const tabs = document.querySelector(".tabs");
    const open = tabs?.querySelector("[aria-current]");
    if (open) tabs.scrollLeft = open.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - open.offsetWidth) / 2;
  });
}

async function load() {
  const before = data?.attempts.length;
  talks = {};
  try {
    data = await loadData();
  } catch (error) {
    document.body.classList.remove("ws");
    return main.replaceChildren(el("div", { class: "page" },
      failure("The challenges didn't load.", error.message, el("button", { type: "button", class: "btn quiet small", onclick: load }, "Try again"))));
  }
  if (data.attempts.length !== before) copied = null; // the run it was copied for has arrived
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
