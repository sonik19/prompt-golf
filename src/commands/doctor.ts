import { spawnSync } from "node:child_process";

const CHECKS = [
  {
    name: "Claude Code installed",
    command: ["claude", "--version"],
    fix: "Install Claude Code and make sure `claude` is on your PATH.",
  },
  {
    name: "Claude Code signed in",
    command: ["claude", "auth", "status"],
    fix: "Run `claude auth login`.",
  },
  {
    name: "Docker running",
    command: ["docker", "info", "--format", "{{.ServerVersion}}"],
    fix: "Install and start Docker, then try again.",
  },
] as const;

/** Checks local prerequisites. Command output is not shown, as it can include account details. */
export function doctor(): boolean {
  let ok = true;
  for (const { name, command, fix } of CHECKS) {
    const [bin, ...args] = command;
    const passed = spawnSync(bin, args, { stdio: "ignore", timeout: 15_000 }).status === 0;
    console.log(`${passed ? "ok  " : "FAIL"}  ${name}${passed ? "" : `\n      ${fix}`}`);
    ok &&= passed;
  }
  return ok;
}
