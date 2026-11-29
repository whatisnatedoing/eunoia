-- Run this once in the Supabase SQL editor.
-- It creates the table the landing page writes to.

create table if not exists public.waitlist (
  id         uuid primary key default gen_random_uuid(),
  email      text not null unique,
  created_at timestamptz not null default now()
);

-- Lock the table down. With row level security on and no policies, the public
-- (anon) key can't read or write it. Only the server-side service_role key can,
-- which is what api/waitlist.js and a future admin page use.
alter table public.waitlist enable row level security;
