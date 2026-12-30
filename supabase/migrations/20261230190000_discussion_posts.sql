-- Public talk about a challenge. Posts cannot be edited, only deleted by their author.
create table public.discussion_posts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  challenge_id text not null references public.challenges (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- The GitHub name when posting. Set by a trigger, so that nobody can post under another name.
  author text not null,
  body text not null check (length(body) <= 4000 and body ~ '\S')
);
comment on table public.discussion_posts is 'Discussion of each challenge. Readable by anyone.';
create index discussion_posts_challenge_id_idx on public.discussion_posts (challenge_id, id desc);
create index discussion_posts_user_id_idx on public.discussion_posts (user_id);

-- Reads the identity GitHub confirmed, because users can change their own user_metadata.
create function public.set_discussion_author() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  select identity_data ->> 'user_name' into new.author from auth.identities where user_id = new.user_id and provider = 'github' limit 1;
  new.author := coalesce(new.author, 'GitHub user');
  return new;
end;
$$;
revoke all on function public.set_discussion_author() from public, anon, authenticated;
create trigger set_discussion_author before insert on public.discussion_posts for each row execute function public.set_discussion_author();

alter table public.discussion_posts enable row level security;
create policy "Anyone can read discussions" on public.discussion_posts for select to anon, authenticated using (true);
create policy "Users can post as themselves" on public.discussion_posts for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users can delete their own posts" on public.discussion_posts for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.discussion_posts from anon, authenticated;
grant select on public.discussion_posts to anon, authenticated;
grant insert (challenge_id, body), delete on public.discussion_posts to authenticated;
grant select, insert, update, delete on public.discussion_posts to service_role;
