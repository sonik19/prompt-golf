import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import type { ResultStore } from "../core/contracts.ts";
import { SpendBenchError } from "../core/errors.ts";

export const UI_DIR = join(import.meta.dirname, "..", "..", "ui");
/** Prompts and solutions are untrusted text, so nothing but the page's own files may run or load. */
export const contentSecurityPolicy = (connect = "'self'") =>
  `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src ${connect}; frame-ancestors 'none'`;
export const FILES: Record<string, [file: string, type: string]> = {
  "/": ["index.html", "text/html"],
  "/app.js": ["app.js", "text/javascript"],
  "/style.css": ["style.css", "text/css"],
  "/data.js": ["data.js", "text/javascript"],
  "/favicon.svg": ["favicon.svg", "image/svg+xml"],
  "/favicon.ico": ["favicon.ico", "image/x-icon"],
  "/apple-touch-icon.png": ["apple-touch-icon.png", "image/png"],
  "/archivo.woff2": ["archivo.woff2", "font/woff2"],
  "/red-hat-mono.woff2": ["red-hat-mono.woff2", "font/woff2"],
};

/** Serves a read-only page to this computer only. Resolves once it is listening. */
export function startServer(store: ResultStore, port: number): Promise<{ url: string; close: () => void }> {
  const server = createServer(async (request, response) => {
    const send = (status: number, type: string, body: string | Buffer) => {
      response.writeHead(status, {
        "Content-Type": /^(font|image)\//.test(type) ? type : `${type}; charset=utf-8`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": contentSecurityPolicy(),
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
      if (file) return send(200, file[1], readFileSync(join(UI_DIR, file[0])));
      if (path === "/api/data") {
        const [challenges, results] = await Promise.all([store.challenges(), store.list()]);
        return send(200, "application/json", JSON.stringify({ challenges, ...results }));
      }
      const raw = path.startsWith("/raw/") ? await store.rawResult(path.slice("/raw/".length)) : null;
      return raw === null ? send(404, "text/plain", "Not found") : send(200, "text/plain", raw);
    } catch (error) {
      return send(500, "text/plain", error instanceof Error ? error.message : "Unknown error");
    }
  });

  return new Promise((resolve, reject) => {
    server.on("error", (error: NodeJS.ErrnoException) => {
      reject(new SpendBenchError(error.code === "EADDRINUSE" ? `Port ${port} is in use. Choose another with --port.` : error.message));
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
