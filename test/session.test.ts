import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test, type TestContext } from "node:test";
import { Session } from "../src/stores/session.ts";

const token = (accessToken: string, expires_in = 3600) => ({
  access_token: accessToken, refresh_token: `${accessToken}-refresh`, expires_in, user: { user_metadata: { user_name: "octocat" } },
});

/** A stand-in for Supabase's sign-in service. */
async function setup(t: TestContext, respond: (url: string, body: any) => [status: number, body?: unknown]) {
  const calls: { url: string; body: any; login: unknown }[] = [];
  const server = createServer(async (request, response) => {
    let text = "";
    for await (const chunk of request) text += chunk;
    const body = text ? JSON.parse(text) : undefined;
    calls.push({ url: request.url!, body, login: request.headers.authorization });
    const [status, result] = respond(request.url!, body);
    response.writeHead(status).end(JSON.stringify(result ?? {}));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const dir = mkdtempSync(join(tmpdir(), "spendbench-test-"));
  t.after(() => {
    server.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const file = join(dir, "spendbench", "session.json");
  return { calls, file, session: new Session(file, `http://127.0.0.1:${(server.address() as AddressInfo).port}`) };
}

/** Plays the browser: returns to the address the sign-in asked for. */
const visit = (authorize: string, query: string) => fetch(`${new URL(authorize).searchParams.get("redirect_to")}?${query}`);

test("signs in through the browser and keeps the login private", async (t) => {
  let challenge: string | null = null;
  const { session, calls, file } = await setup(t, (_, { auth_code, code_verifier }) => {
    const proven = createHash("sha256").update(code_verifier).digest("base64url") === challenge;
    return auth_code === "good" && proven ? [200, token("a")] : [400];
  });
  let pages: number[] = [];
  const name = await session.signIn(async (url) => {
    const { searchParams, pathname } = new URL(url);
    challenge = searchParams.get("code_challenge");
    assert.deepEqual([pathname, searchParams.get("provider"), searchParams.get("code_challenge_method")], ["/auth/v1/authorize", "github", "s256"]);
    assert.match(searchParams.get("redirect_to")!, /^http:\/\/127\.0\.0\.1:\d+\/callback$/);
    // A forged code and a stray request do not end the wait.
    pages.push((await visit(url, "code=forged")).status, (await fetch(new URL("/favicon.ico", searchParams.get("redirect_to")!))).status);
    pages.push((await visit(url, "code=good")).status);
  });
  assert.equal(name, "octocat");
  assert.deepEqual(pages.slice(0, 2), [400, 404]);
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.equal((await session.current()).accessToken, "a");
  assert.equal(calls.length, 2, "a fresh token is used as it is");
});

test("reports a cancelled sign-in and one that takes too long", async (t) => {
  const { session, file } = await setup(t, () => [400]);
  await assert.rejects(session.signIn((url) => void visit(url, "error=access_denied")), /was cancelled/);
  await assert.rejects(session.signIn(() => {}, 50), /took too long/);
  await assert.rejects(session.current(), /Sign in first/);
  assert.equal(existsSync(file), false);
});

test("renews an expired login, and asks to sign in again only when it is refused", async (t) => {
  let answer: [number, unknown?] = [200, token("new")];
  const { session, calls, file } = await setup(t, () => answer);
  await session.signIn((url) => void visit(url, "code=x"));
  const expire = () => writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, "utf8")), expiresAt: 0 }));

  expire();
  answer = [200, token("renewed")];
  assert.equal((await session.current()).accessToken, "renewed");
  assert.deepEqual(calls.at(-1)!.body, { refresh_token: "new-refresh" });

  expire();
  answer = [503];
  await assert.rejects(session.current(), /Try again in a moment/);
  answer = [400];
  await assert.rejects(session.current(), /has expired/);
  assert.ok(existsSync(file));
});

test("uses the login another run has just renewed", async (t) => {
  let file = "";
  const context = await setup(t, (url) => {
    if (url.includes("pkce")) return [200, token("old", 0)];
    writeFileSync(file, JSON.stringify({ accessToken: "other", refreshToken: "r", expiresAt: Date.now(), name: "octocat" }));
    return [400];
  });
  file = context.file;
  await context.session.signIn((url) => void visit(url, "code=x"));
  assert.equal((await context.session.current()).accessToken, "other");
});

test("signs out on this computer and at Supabase", async (t) => {
  const { session, calls, file } = await setup(t, () => [200, token("a")]);
  await session.signIn((url) => void visit(url, "code=x"));
  assert.equal(await session.signOut(), true);
  assert.deepEqual([calls.at(-1)!.url, calls.at(-1)!.login, existsSync(file)], ["/auth/v1/logout?scope=local", "Bearer a", false]);
  assert.equal(await session.signOut(), false);
});
