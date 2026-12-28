-- The database fills in the owner, and users have no right to set it. Results cannot be changed once saved.
alter table public.attempts alter column user_id set default auth.uid();

create policy "Users can save their own results" on public.attempts for insert to authenticated with check ((select auth.uid()) = user_id);

grant insert (
  id, created_at, challenge_id, challenge_version, mode, provider, harness, requested_model, effort, prompt, user_prompts, solution, status, error,
  models, input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, estimated_cost_usd, agent_turns, duration_ms, grade, raw_output
) on public.attempts to authenticated;

-- The local results page offers the raw output. Row level security still limits it to the owner.
grant select (raw_output) on public.attempts to authenticated;
