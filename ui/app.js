// Text is only ever added as text nodes, never as HTML, because prompts and solutions are untrusted.
const main = document.querySelector("#main");
const nav = document.querySelector("#tasks");
let data;
let order = "best";

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (value !== undefined && value !== false) node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((child) => child !== null));
  return node;
}

const NONE = "Not reported";
const number = (value) => value?.toLocaleString("en-US") ?? NONE;
const cost = (value) => (value === null ? NONE : `$${value.toFixed(4)}`);
const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`;
const date = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const shortDate = (iso) =>
  new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const model = ({ run, requestedModel }) => run.models.join(", ") || `${requestedModel} (requested)`;
const titleOf = (id) => data.challenges.find((c) => c.id === id)?.title ?? id;
const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

function score({ grade }) {
  if (!grade) return el("span", { class: "muted" }, "Not graded");
  if (grade.status === "error") return el("span", { class: "warn" }, "Grading failed");
  const text = `${grade.passed}/${grade.total}${grade.status === "timed_out" ? " (tests timed out)" : ""}`;
  return el("span", { class: grade.passed === grade.total ? "good" : "bad" }, text);
}

const STATUS = { completed: "Completed", failed: "Failed", timed_out: "Timed out" };

/** The pack's ranking: score, then estimated cost, then time. Unknown values come last. */
function byRank(a, b) {
  const share = ({ grade }) => (grade && grade.passed !== null ? grade.passed / grade.total : -1);
  const price = ({ run }) => run.estimatedCostUsd ?? Number.MAX_VALUE;
  return share(b) - share(a) || price(a) - price(b) || a.run.durationMs - b.run.durationMs;
}

function renderNav(current) {
  const link = (id, title, detail) =>
    el("a", { href: `#/${id ? `task/${id}` : ""}`, "aria-current": current === id ? "page" : undefined }, title, el("small", {}, detail));
  const runs = (id) => plural(data.attempts.filter((a) => a.challengeId === id).length, "run");
  nav.replaceChildren(
    link("", "All tasks", plural(data.attempts.length, "run")),
    ...data.challenges.map((c) => link(c.id, c.title, `${c.difficulty}, ${runs(c.id)}`)),
  );
}

function resultsTable(attempts, showTask) {
  const columns = [
    ["Score", score],
    ...(showTask ? [["Task", (a) => titleOf(a.challengeId)]] : []),
    ["Initial prompt", (a) => el("a", { href: `#/run/${a.id}` }, a.prompt), "prompt"],
    ["Model", model],
    ["Effort", (a) => a.effort ?? "Default"],
    ["Est. API cost", (a) => cost(a.run.estimatedCostUsd), "num"],
    ["Time", (a) => seconds(a.run.durationMs), "num"],
    ["Started", (a) => shortDate(a.createdAt)],
  ];
  return el("div", { class: "scroll" }, el("table", {},
    el("thead", {}, el("tr", {}, columns.map(([label, , kind]) => el("th", { scope: "col", class: kind }, label)))),
    el("tbody", {}, attempts.map((a) => el("tr", {}, columns.map(([, value, kind]) => el("td", { class: kind }, value(a)))))),
  ));
}

function renderTask(id) {
  const task = data.challenges.find((c) => c.id === id);
  if (id && !task) return renderMissing("This task doesn't exist.");
  const attempts = data.attempts.filter((a) => !id || a.challengeId === id);
  // Costs only compare within a task, so the combined view keeps each task's results together.
  const position = (a) => data.challenges.findIndex((c) => c.id === a.challengeId);
  if (order === "best") attempts.sort((a, b) => position(a) - position(b) || byRank(a, b));

  const select = el("select", { onchange: (event) => { order = event.target.value; render(); } },
    el("option", { value: "best", selected: order === "best" && "" }, "Correct first, then cheapest"),
    el("option", { value: "newest", selected: order === "newest" && "" }, "Newest first"));

  main.replaceChildren(...[
    el("h1", {}, task?.title ?? "All tasks"),
    task ? el("p", { class: "muted" }, `${task.difficulty}, ${task.testCount} tests, ${task.language}, version ${task.version}`) : null,
    task ? el("details", {}, el("summary", {}, "Task description"), el("pre", { class: "wrap text" }, task.task.trim())) : null,
    el("div", { class: "bar" }, el("h2", {}, "Results"), attempts.length > 1 ? el("label", {}, "Sort by ", select) : null),
    attempts.length > 0
      ? resultsTable(attempts, !id)
      : el("div", {}, el("p", {}, "No runs yet. Start one from the project folder:"),
          el("pre", { class: "wrap" }, `npm run arena -- run ${id || data.challenges[0]?.id || "<task>"}`)),
    data.unreadable > 0
      ? el("p", { class: "muted" }, `${plural(data.unreadable, "run folder")} not shown: still running, stopped early, or unreadable.`)
      : null,
  ].filter(Boolean));
}

function renderRun(id) {
  const attempt = data.attempts.find((a) => a.id === id);
  if (!attempt) return renderMissing("This run doesn't exist.");
  const { run, grade } = attempt;
  const facts = [
    ["Score", score(attempt)],
    ["Run status", STATUS[run.status] ?? run.status],
    ["Model used", run.models.join(", ") || NONE],
    ["Model requested", attempt.requestedModel],
    ["Effort", attempt.effort ?? "Model default"],
    ["Est. API cost", cost(run.estimatedCostUsd)],
    ["Elapsed", seconds(run.durationMs)],
    ["User prompts", number(attempt.userPrompts)],
    ["Agent turns", number(run.agentTurns)],
    ["Input tokens", number(run.tokens.input)],
    ["Output tokens", number(run.tokens.output)],
    ["Cache read tokens", number(run.tokens.cacheRead)],
    ["Cache write tokens", number(run.tokens.cacheWrite)],
    ["Started", date(attempt.createdAt)],
    ["Mode", attempt.mode],
    ["Provider", attempt.providerId],
    ["Task version", attempt.challengeVersion],
    ["Run ID", attempt.id],
  ];
  main.replaceChildren(...[
    el("p", {}, el("a", { href: `#/task/${attempt.challengeId}` }, `← ${titleOf(attempt.challengeId)}`)),
    el("h1", {}, "Run details"),
    run.error ? el("p", { class: "bad" }, run.error) : null,
    el("h2", {}, "Initial prompt"),
    el("pre", { class: "wrap" }, attempt.prompt),
    el("h2", {}, "Result and metadata"),
    el("dl", {}, facts.map(([label, value]) => el("div", {}, el("dt", {}, label), el("dd", {}, value instanceof Node ? value : String(value))))),
    el("p", { class: "muted" }, el("br"), "The API cost is an estimate at API prices, not a subscription charge."),
    grade?.failures.length ? el("h2", {}, "What failed") : null,
    grade?.failures.length
      ? el("ul", { class: "failures" }, grade.failures.map((f) => el("li", {}, el("code", {}, f.test), `: ${f.message}`)))
      : null,
    grade?.error ? el("h2", {}, "Grading error") : null,
    grade?.error ? el("pre", { class: "wrap" }, grade.error) : null,
    el("h2", {}, "Solution"),
    attempt.solution === null ? el("p", { class: "muted" }, "The agent left no solution file.") : el("pre", {}, attempt.solution),
    attempt.hasRawResult ? el("h2", {}, "Raw result") : null,
    attempt.hasRawResult ? el("a", { href: `/raw/${attempt.id}`, target: "_blank" }, "Open Claude Code's unmodified output") : null,
  ].filter(Boolean));
}

function renderMissing(message) {
  main.replaceChildren(el("h1", {}, "Not found"), el("p", {}, message), el("a", { href: "#/" }, "Show all tasks"));
}

function render() {
  const [, kind, id = ""] = decodeURIComponent(location.hash).split("/");
  const run = kind === "run" ? data.attempts.find((a) => a.id === id) : undefined;
  renderNav(kind === "run" ? run?.challengeId : id);
  if (kind === "run") renderRun(id);
  else renderTask(id);
}

async function load() {
  try {
    const response = await fetch("/api/data");
    if (!response.ok) throw new Error(await response.text());
    data = await response.json();
    render();
  } catch (error) {
    main.replaceChildren(
      el("h1", {}, "Couldn't load your results"),
      el("p", {}, error instanceof TypeError ? "The server isn't responding. Start it again with: npm run arena -- ui" : error.message),
    );
  }
}

window.addEventListener("hashchange", () => {
  if (!data) return;
  render();
  main.focus();
  scrollTo(0, 0);
});
document.querySelector("#refresh").addEventListener("click", load);
load();
