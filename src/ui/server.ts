import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { listChallenges, readTask } from "../core/challenges.ts";
import { ArenaError } from "../core/errors.ts";
import { listAttempts, readRawResult, RUNS_DIR } from "../core/workspace.ts";

const UI_DIR = join(import.meta.dirname, "..", "..", "ui");
const FILES: Record<string, [file: string, type: string]> = {
  "/": ["index.html", "text/html"],
  "/app.js": ["app.js", "text/javascript"],
  "/style.css": ["style.css", "text/css"],
  "/mock.js": ["mock.js", "text/javascript"],
};

function loadData(root: string, runsDir: string) {
  const challenges = listChallenges(root).map((challenge) => {
    const { id, title, difficulty, version, language, testCount } = challenge;
    return { id, title, difficulty, version, language, testCount, task: readTask(challenge) };
  });
  return { challenges, ...listAttempts(runsDir) };
}

/** Serves a read-only page to this computer only. Resolves once it is listening. */
export function startServer(root: string, port: number, runsDir = RUNS_DIR): Promise<{ url: string; close: () => void }> {
  const server = createServer((request, response) => {
    const send = (status: number, type: string, body: string) => {
      response.writeHead(status, {
        "Content-Type": `${type}; charset=utf-8`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        // Prompts and solutions are untrusted text, so nothing but the page's own files may run or load.
        "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'",
      });
      response.end(body);
    };

    // Refusing other host names stops a website from reading the data by pointing its own domain at this computer.
    const { port: actual } = server.address() as AddressInfo;
    if (![`127.0.0.1:${actual}`, `localhost:${actual}`].includes(request.headers.host ?? "")) return send(403, "text/plain", "Forbidden");
    if (request.method !== "GET") return send(405, "text/plain", "Method not allowed");

    try {
      const path = (request.url ?? "/").split("?")[0]!;
      const file = Object.hasOwn(FILES, path) ? FILES[path] : undefined;
      if (file) return send(200, file[1], readFileSync(join(UI_DIR, file[0]), "utf8"));
      if (path === "/api/data") return send(200, "application/json", JSON.stringify(loadData(root, runsDir)));
      const raw = path.startsWith("/raw/") ? readRawResult(path.slice("/raw/".length), runsDir) : null;
      return raw === null ? send(404, "text/plain", "Not found") : send(200, "text/plain", raw);
    } catch (error) {
      return send(500, "text/plain", error instanceof Error ? error.message : "Unknown error");
    }
  });

  return new Promise((resolve, reject) => {
    server.on("error", (error: NodeJS.ErrnoException) => {
      reject(new ArenaError(error.code === "EADDRINUSE" ? `Port ${port} is in use. Choose another with --port.` : error.message));
    });
    server.listen(port, "127.0.0.1", () => {
      const close = () => {
        server.close();
        server.closeAllConnections();
      };
      resolve({ url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`, close });
    });
  });
}
