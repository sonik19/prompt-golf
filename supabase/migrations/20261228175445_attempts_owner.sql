-- Null until the CLI can sign in: it stores results with the secret key, which belongs to no user.
alter table public.attempts add column user_id uuid references auth.users (id) on delete set null;
create index attempts_user_id_idx on public.attempts (user_id);

create policy "Users can read their own results" on public.attempts for select to authenticated using ((select auth.uid()) = user_id);

-- Everything but raw_output, which the site does not show.
grant select (
  id, created_at, challenge_id, challenge_version, mode, provider, harness, requested_model, effort, prompt, user_prompts, solution, status, error,
  models, input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, estimated_cost_usd, agent_turns, duration_ms, grade, has_raw_output, user_id
) on public.attempts to authenticated;
