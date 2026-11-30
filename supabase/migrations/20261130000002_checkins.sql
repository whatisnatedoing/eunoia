-- Eunoia app: check-ins, row level security and in-app account deletion.

-- 1. Check-ins -------------------------------------------------------------
create table if not exists public.checkins (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  feeling    text not null check (feeling in ('overwhelmed','anxious','sad','drained','okay','calm','hopeful')),
  intensity  smallint not null check (intensity between 1 and 5),
  note       text check (char_length(note) <= 2000),
  created_at timestamptz not null default now()
);

create index if not exists checkins_user_created_idx on public.checkins (user_id, created_at desc);

-- 2. Row level security: people can only ever see and change their own rows ----
alter table public.checkins enable row level security;

drop policy if exists "checkins: read own" on public.checkins;
create policy "checkins: read own"   on public.checkins for select to authenticated using (auth.uid() = user_id);
drop policy if exists "checkins: insert own" on public.checkins;
create policy "checkins: insert own" on public.checkins for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "checkins: delete own" on public.checkins;
create policy "checkins: delete own" on public.checkins for delete to authenticated using (auth.uid() = user_id);
-- No update policy on purpose: a check-in is a record of how you felt at the time.

-- 3. In-app account deletion (the App Store requires this if people can create accounts) ----
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = public, auth
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
