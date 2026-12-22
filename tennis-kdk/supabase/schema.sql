create table public.tournaments (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 1 and 120),
 settings jsonb not null default '{}'::jsonb check (jsonb_typeof(settings) = 'object'),
 schedule jsonb not null default '{}'::jsonb check (jsonb_typeof(schedule) = 'object'),
 scores jsonb not null default '{}'::jsonb check (jsonb_typeof(scores) = 'object'),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index tournaments_owner_updated_idx on public.tournaments(owner_id, updated_at desc);
alter table public.tournaments enable row level security;
revoke all on table public.tournaments from anon, authenticated;
grant select, insert, update, delete on table public.tournaments to authenticated;
create policy tournament_select_own on public.tournaments for select to authenticated using ((select auth.uid()) = owner_id);
create policy tournament_insert_own on public.tournaments for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy tournament_update_own on public.tournaments for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id);
create policy tournament_delete_own on public.tournaments for delete to authenticated using ((select auth.uid()) = owner_id);
