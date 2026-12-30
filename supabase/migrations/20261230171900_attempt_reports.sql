-- A player's objection to a disqualification, for the project's owner to read. One per attempt, and final once sent.
create table public.attempt_reports (
  attempt_id text primary key references public.attempts (id) on delete cascade,
  created_at timestamptz not null default now(),
  message text check (length(message) <= 2000)
);
comment on table public.attempt_reports is 'Players'' reports that a disqualification is wrong. Compare attempt_checks. Reporting does not change the verdict.';

alter table public.attempt_reports enable row level security;
create policy "Users can read their own reports" on public.attempt_reports for select to authenticated
  using (exists (select 1 from public.attempts where attempts.id = attempt_reports.attempt_id and attempts.user_id = (select auth.uid())));
create policy "Users can report their own disqualified results" on public.attempt_reports for insert to authenticated
  with check (exists (
    select 1 from public.attempts join public.attempt_checks on attempt_checks.attempt_id = attempts.id
    where attempts.id = attempt_reports.attempt_id and attempts.user_id = (select auth.uid()) and attempt_checks.verdict = 'flagged'
  ));

revoke all on public.attempt_reports from anon, authenticated;
grant select, insert (attempt_id, message) on public.attempt_reports to authenticated;
grant select, insert, update, delete on public.attempt_reports to service_role;
