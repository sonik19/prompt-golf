import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { SpendBenchError, InfrastructureError } from "../core/errors.ts";
import { PROJECT_URL, PUBLISHABLE_KEY } from "./project.ts";

/** Holds the user's login, so agents must not see it. */
export const SESSION_FILE = join(homedir(), ".spendbench", "session.json");

const SIGN_IN_LIMIT_MS = 5 * 60_000;
/** Renews a token this long before it expires, so that it lasts for the request it is meant for. */
const MARGIN_S = 60;

interface SavedSession {
  accessToken: string;
  refreshToken: string;
  /** Unix time in seconds. */
  expiresAt: number;
  name: string;
}

export function openBrowser(url: string): void {
  const command = process.platform === "darwin" ? "open" : process.env.WSL_DISTRO_NAME ? "wslview" : "xdg-open";
  // The address is printed too, so it does not matter if this fails.
  spawn(command, [url], { stdio: "ignore", detached: true }).on("error", () => {}).unref();
}

const page = (message: string) => `<!doctype html><meta charset="utf-8"><title>SpendBench</title><p style="font: 18px system-ui; margin: 20vh auto; text-align: center">${message}</p>`;

/** The user's GitHub sign-in, through Supabase. */
export class Session {
  private readonly file: string;
  private readonly url: string;

  constructor(file = SESSION_FILE, url = PROJECT_URL) {
    this.file = file;
    this.url = url;
  }

  private read(): SavedSession | null {
    if (!existsSync(this.file)) return null;
    try {
      const saved = JSON.parse(readFileSync(this.file, "utf8"));
      return typeof saved?.refreshToken === "string" ? saved : null;
    } catch {
      return null;
    }
  }

  /** Replaces the file in one step, because another run may be reading it. */
  private write(session: SavedSession): void {
    mkdirSync(dirname(this.file), { recursive: true, mode: 0o700 });
    const temporary = `${this.file}.${process.pid}`;
    writeFileSync(temporary, JSON.stringify(session), { mode: 0o600 });
    chmodSync(temporary, 0o600);
    renameSync(temporary, this.file);
  }

  private async requestToken(grant: "pkce" | "refresh_token", body: object): Promise<SavedSession | null> {
    let response: Response;
    try {
      response = await fetch(`${this.url}/auth/v1/token?grant_type=${grant}`, {
        method: "POST",
        headers: { apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(30_000),
      });
    } catch (error) {
      throw new InfrastructureError(`Cannot reach Supabase: ${((error as Error).cause as Error | undefined)?.message ?? (error as Error).message}`);
    }
    // Only a refusal means the login is no good. Anything else may pass.
    if (response.status >= 500 || response.status === 429) throw new InfrastructureError(`Supabase could not check your sign-in (${response.status}). Try again in a moment.`);
    if (!response.ok) return null;
    const token: any = await response.json();
    const session = {
      accessToken: token.access_token,
      refreshToken: token.refresh_token,
      expiresAt: Math.floor(Date.now() / 1000) + token.expires_in,
      name: token.user?.user_metadata?.user_name ?? "GitHub user",
    };
    this.write(session);
    return session;
  }

  /** A working login, renewed if needed. Throws if the user has to sign in. */
  async current(): Promise<{ accessToken: string; name: string }> {
    const saved = this.read();
    if (!saved) throw new SpendBenchError("Sign in first: spendbench login");
    const fresh = ({ expiresAt }: SavedSession) => expiresAt - MARGIN_S > Date.now() / 1000;
    if (fresh(saved)) return saved;
    const renewed = await this.requestToken("refresh_token", { refresh_token: saved.refreshToken });
    if (renewed) return renewed;
    // Each refresh token works once, so a run at the same time may have used this one and saved the next.
    const latest = this.read();
    if (latest && fresh(latest)) return latest;
    throw new SpendBenchError("Your sign-in has expired. Sign in again: spendbench login");
  }

  /** Signs in with GitHub in the browser, which then returns to a one-time address on this computer. Returns the user's name. */
  async signIn(open: (url: string) => void, limitMs = SIGN_IN_LIMIT_MS): Promise<string> {
    // Proves that the code came from the sign-in started here, so another page cannot slip in its own.
    const verifier = randomBytes(48).toString("base64url");
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    return new Promise((resolve, reject) => {
      const finish = (settle: () => void) => {
        clearTimeout(timer);
        server.close();
        server.closeIdleConnections();
        settle();
      };
      const server = createServer(async (request, response) => {
        const send = (status: number, message: string) =>
          response.writeHead(status, { "Content-Type": "text/html; charset=utf-8", Connection: "close" }).end(page(message));
        const { pathname, searchParams } = new URL(request.url ?? "/", "http://127.0.0.1");
        if (pathname !== "/callback") return send(404, "Not found.");
        if (searchParams.get("error")) {
          send(200, "Sign-in did not finish. You can close this tab and try again.");
          const reason = searchParams.get("error") === "access_denied" ? "was cancelled" : `failed: ${searchParams.get("error_description") || searchParams.get("error")}`;
          return finish(() => reject(new SpendBenchError(`Sign-in ${reason}`)));
        }
        try {
          const code = searchParams.get("code");
          const session = code && (await this.requestToken("pkce", { auth_code: code, code_verifier: verifier }));
          // Keeps waiting, since the real sign-in may still be on its way.
          if (!session) return send(400, "This sign-in link is not valid.");
          send(200, "You are signed in to SpendBench. You can close this tab.");
          finish(() => resolve(session.name));
        } catch (error) {
          send(502, "Sign-in did not finish. You can close this tab and try again.");
          finish(() => reject(error));
        }
      });
      const timer = setTimeout(() => finish(() => reject(new SpendBenchError("Sign-in took too long. Try again."))), limitMs);
      server.on("error", (error) => finish(() => reject(new InfrastructureError(`Could not wait for the sign-in: ${error.message}`))));
      server.listen(0, "127.0.0.1", () => {
        const redirect = `http://127.0.0.1:${(server.address() as AddressInfo).port}/callback`;
        open(`${this.url}/auth/v1/authorize?${new URLSearchParams({ provider: "github", redirect_to: redirect, code_challenge: challenge, code_challenge_method: "s256" })}`);
      });
    });
  }

  /** Forgets the login on this computer, and ends it at Supabase if that can be reached. Returns whether there was one. */
  async signOut(): Promise<boolean> {
    const saved = this.read();
    rmSync(this.file, { force: true });
    if (!saved) return false;
    await fetch(`${this.url}/auth/v1/logout?scope=local`, {
      method: "POST",
      headers: { apikey: PUBLISHABLE_KEY, Authorization: `Bearer ${saved.accessToken}` },
      signal: AbortSignal.timeout(10_000),
    }).catch(() => {});
    return true;
  }
}
