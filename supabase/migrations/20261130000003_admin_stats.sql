-- Admin dashboard numbers. Counts only: this function never returns anyone's
-- check-in text, feelings or intensities, so the admin page can't read them either.
-- Only the service_role key (used by apps/admin/api) is allowed to call it.

create or replace function public.admin_stats()
returns jsonb
language sql
stable
security definer
set search_path = public, auth
as $$
  select jsonb_build_object(
    'waitlist_total', (select count(*) from public.waitlist),
    'waitlist_7d',    (select count(*) from public.waitlist where created_at > now() - interval '7 days'),
    'accounts_total', (select count(*) from auth.users),
    'accounts_7d',    (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'checkins_total', (select count(*) from public.checkins),
    'checkins_7d',    (select count(*) from public.checkins where created_at > now() - interval '7 days'),
    'active_7d',      (select count(distinct user_id) from public.checkins where created_at > now() - interval '7 days'),
    -- Last 14 days (UTC), oldest first
    'daily', (
      select jsonb_agg(
        jsonb_build_object(
          'day',      to_char(d, 'YYYY-MM-DD'),
          'waitlist', (select count(*) from public.waitlist w where w.created_at >= d and w.created_at < d + interval '1 day'),
          'checkins', (select count(*) from public.checkins c where c.created_at >= d and c.created_at < d + interval '1 day')
        )
        order by d
      )
      from generate_series(date_trunc('day', now()) - interval '13 days', date_trunc('day', now()), interval '1 day') as d
    )
  );
$$;

revoke all on function public.admin_stats() from public, anon, authenticated;
grant execute on function public.admin_stats() to service_role;
