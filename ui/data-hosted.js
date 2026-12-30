import { key, url } from "./config.js";

/** Rows the API returns at most at a time. */
const PAGE = 1000;
const ATTEMPT = "id,createdAt:created_at,challengeId:challenge_id,challengeVersion:challenge_version,mode,provider,harness,requestedModel:requested_model,"
  + "effort,prompt,userPrompts:user_prompts,solution,status,error,models,input:input_tokens,output:output_tokens,cacheRead:cache_read_tokens,"
  + "cacheWrite:cache_write_tokens,estimatedCostUsd:estimated_cost_usd,agentTurns:agent_turns,durationMs:duration_ms,grade,check:attempt_checks(verdict,reason),report:attempt_reports(createdAt:created_at)";

// supabase.js, loaded before this module, defines `supabase`.
const client = supabase.createClient(url, key, { auth: { flowType: "pkce" } });

/** Signing in with GitHub. `user` is null when signed out, and `error` says why the last attempt failed. */
export const account = {
  user: null,
  error: null,
  async signIn() {
    const { error } = await client.auth.signInWithOAuth({ provider: "github", options: { redirectTo: `${location.origin}/` } });
    if (error) throw error;
  },
  async signOut() {
    // Only this browser. The local session is removed even if the server cannot be reached.
    await client.auth.signOut({ scope: "local" });
  },
};

async function rows(query) {
  const { data, error } = await query;
  if (error) throw new Error("The database isn't responding. Try again in a moment.");
  return data;
}

/** Row level security returns only the signed-in user's own results. */
async function loadAttempts() {
  const attempts = [];
  for (;;) {
    const page = await rows(client.from("attempts").select(ATTEMPT).order("created_at", { ascending: false }).order("id").range(attempts.length, attempts.length + PAGE - 1));
    attempts.push(...page.map(({ status, error, models, input, output, cacheRead, cacheWrite, estimatedCostUsd, agentTurns, durationMs, ...attempt }) => ({
      ...attempt,
      run: { status, error, models, tokens: { input, output, cacheRead, cacheWrite }, estimatedCostUsd, agentTurns, durationMs },
    })));
    if (page.length < PAGE) return attempts;
  }
}

/** Tells the project's owner that a disqualification looks wrong. `message` may be empty. */
export async function reportCheck(attemptId, message) {
  const { error } = await client.from("attempt_reports").insert({ attempt_id: attemptId, message: message || null });
  // 23505: already reported, for example in another tab.
  if (error && error.code !== "23505") throw new Error("Your report wasn't sent. Try again in a moment.");
}

const POST = "id,createdAt:created_at,author,userId:user_id,body";
/** Posts loaded at a time. */
const POSTS = 50;

/** What players say about a challenge. Anyone can read it, and signed-in users can post. */
export const discussion = {
  /** The newest posts first, or those older than the post with the ID `before`. `more` says whether older ones remain. */
  async list(challengeId, before) {
    const query = client.from("discussion_posts").select(POST).eq("challenge_id", challengeId);
    const posts = await rows((before ? query.lt("id", before) : query).order("id", { ascending: false }).limit(POSTS + 1));
    return { posts: posts.slice(0, POSTS), more: posts.length > POSTS };
  },
  /** Returns the saved post. The database fills in its author. */
  async post(challengeId, body) {
    const { data, error } = await client.from("discussion_posts").insert({ challenge_id: challengeId, body }).select(POST).single();
    if (error?.code === "PT429") throw new Error("You can post 5 times in 10 minutes. Wait a little, then try again.");
    if (error) throw new Error("Your post wasn't sent. Try again in a moment.");
    return data;
  },
  async remove(id) {
    const { error } = await client.from("discussion_posts").delete().eq("id", id);
    if (error) throw new Error("The post wasn't deleted. Try again in a moment.");
  },
};

export async function loadData() {
  // Finishes signing in when GitHub has just sent the user back, then clears the one-time code or error from the address.
  const { error } = await client.auth.initialize();
  const returned = new URLSearchParams(location.search);
  if (returned.has("code") || returned.has("error")) {
    if (error || returned.has("error")) account.error = returned.get("error") === "access_denied" ? "Sign-in was cancelled." : "Couldn't sign you in. Try again.";
    history.replaceState(null, "", location.pathname);
  }
  const { data: { session } } = await client.auth.getSession();
  account.user = session && { id: session.user.id, name: session.user.user_metadata.user_name ?? "GitHub user" };

  const [challenges, attempts] = await Promise.all([
    rows(client.from("challenges").select("id,title,difficulty,version,language,testCount:test_count,task").order("difficulty").order("id")),
    session ? loadAttempts() : [],
  ]);
  return { challenges, attempts };
}
