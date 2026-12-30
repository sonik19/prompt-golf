-- Whether a prompt already held the answer. Apart from attempts, because users write those and must not write this.
create table public.attempt_checks (
  attempt_id text primary key references public.attempts (id) on delete cascade,
  checked_at timestamptz not null default now(),
  verdict text not null check (verdict in ('clean', 'review', 'flagged')),
  -- Shown to the user. Null when clean.
  reason text,
  -- Null when the prompt was too long to ask the model about.
  model text,
  -- The probability of each question's answer being yes.
  scores jsonb not null
);
comment on table public.attempt_checks is 'Anti-cheat verdicts, written only by the check-prompts function. An attempt without a row has not been checked.';

alter table public.attempt_checks enable row level security;
create policy "Users can read checks of their own results" on public.attempt_checks for select to authenticated
  using (exists (select 1 from public.attempts where attempts.id = attempt_id and attempts.user_id = (select auth.uid())));

revoke all on public.attempt_checks from anon, authenticated;
grant select on public.attempt_checks to authenticated;
grant select, insert, update, delete on public.attempt_checks to service_role;
