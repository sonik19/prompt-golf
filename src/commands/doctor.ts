import { spawnSync } from "node:child_process";

interface Check {
  name: string;
  command: [string, ...string[]];
  fix: string;
}

const HARNESSES: Check[][] = [
  [
    { name: "Claude Code installed", command: ["claude", "--version"], fix: "Install Claude Code and make sure `claude` is on your PATH." },
    { name: "Claude Code signed in", command: ["claude", "auth", "status"], fix: "Run `claude auth login`." },
  ],
  [
    { name: "Codex installed", command: ["codex", "--version"], fix: "Install Codex CLI and make sure `codex` is on your PATH." },
    { name: "Codex signed in", command: ["codex", "login", "status"], fix: "Run `codex login`." },
  ],
];

const DOCKER: Check = {
  name: "Docker running",
  command: ["docker", "info", "--format", "{{.ServerVersion}}"],
  fix: "Install and start Docker, then try again.",
};

/** Command output is not shown, as it can include account details. */
function passes({ name, command: [bin, ...args], fix }: Check): boolean {
  const passed = spawnSync(bin, args, { stdio: "ignore", timeout: 15_000 }).status === 0;
  console.log(`${passed ? "ok  " : "FAIL"}  ${name}${passed ? "" : `\n      ${fix}`}`);
  return passed;
}

/** Checks local prerequisites: Docker, and at least one agent tool. */
export function doctor(): boolean {
  const ready = HARNESSES.map((checks) => checks.map(passes).every(Boolean));
  const docker = passes(DOCKER);
  if (ready.includes(true) && ready.includes(false)) console.log("\nOne agent tool is enough. Set up the other only if you want to use it.");
  return docker && ready.includes(true);
}
