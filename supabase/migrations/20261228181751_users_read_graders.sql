-- Solutions are graded on the user's own computer, which needs the tests. Visitors who are not signed in still cannot read them.
create policy "Signed-in users can read grading tests" on public.challenge_graders for select to authenticated using (true);
grant select on public.challenge_graders to authenticated;
comment on table public.challenge_graders is 'Grading tests. Signed-in users can read them, because grading runs on their own computer. Agents must never see them.';
