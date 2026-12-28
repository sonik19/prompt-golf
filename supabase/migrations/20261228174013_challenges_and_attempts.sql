-- Declared easiest first, so that sorting by difficulty works.
create type public.difficulty as enum ('easy', 'medium', 'hard');

create table public.challenges (
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  difficulty public.difficulty not null,
  version integer not null check (version > 0),
  language text not null check (language = 'python'),
  entrypoint text not null,
  function_name text not null,
  test_count integer not null check (test_count > 0),
  task text not null,
  starter text not null
);
comment on table public.challenges is 'What competitors and agents may see. Readable by anyone.';

create table public.challenge_graders (
  challenge_id text primary key references public.challenges (id) on delete cascade,
  tests text not null
);
comment on table public.challenge_graders is 'Private grading tests. Only the secret key can read them.';

create table public.attempts (
  id text primary key,
  created_at timestamptz not null,
  challenge_id text not null references public.challenges (id),
  challenge_version integer not null,
  mode text not null,
  provider text not null,
  harness text not null,
  requested_model text not null,
  effort text,
  prompt text not null,
  user_prompts integer not null,
  solution text,
  status text not null check (status in ('completed', 'failed', 'timed_out')),
  error text,
  models text[] not null,
  input_tokens bigint,
  output_tokens bigint,
  cache_read_tokens bigint,
  cache_write_tokens bigint,
  estimated_cost_usd double precision,
  agent_turns integer,
  duration_ms double precision not null,
  -- Null when not graded.
  grade jsonb,
  raw_output text,
  has_raw_output boolean generated always as (raw_output is not null) stored
);
comment on table public.attempts is 'Results of runs. Private: holds prompts, solutions and test failures. A null metric means not reported.';
create index attempts_created_at_idx on public.attempts (created_at desc, id);
create index attempts_challenge_id_idx on public.attempts (challenge_id);

alter table public.challenges enable row level security;
alter table public.challenge_graders enable row level security;
alter table public.attempts enable row level security;

create policy "Anyone can read challenges" on public.challenges for select to anon, authenticated using (true);

revoke all on public.challenges, public.challenge_graders, public.attempts from anon, authenticated;
grant select on public.challenges to anon, authenticated;
grant select, insert, update, delete on public.challenges, public.challenge_graders, public.attempts to service_role;
