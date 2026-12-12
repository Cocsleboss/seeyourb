-- =====================================================================
--  SeeU — migration 0017: admins remove photos, dashboard history stored
--  * admin_delete_photo(): an admin removes a photo that breaks the rules
--    (reported photo, or any photo of a reported event). The row goes
--    away at once (gone from the app); the website then deletes the files
--    with the admin's session (storage policy photos_storage_delete_admin:
--    only files of a photo an admin removed). Pending reports on the photo
--    become "actioned"; logged in admin_actions ('photo_delete').
--  * admin_list_event_photos(): the photos of an event that was reported,
--    shown on the report page. Admins may sign their URLs (the read policy
--    photos_storage_select_reported now covers them too).
--  * Dashboard: admin_stats_daily() read 30 days of sessions on every
--    load. Closed days are now stored in admin_stats_days (Europe/Paris
--    days, filled every night by pg_cron, backfilled here); only today
--    (and a day the job missed) is still computed live.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Journal
-- ---------------------------------------------------------------------
alter table public.admin_actions drop constraint if exists admin_actions_action_check;
alter table public.admin_actions add constraint admin_actions_action_check check (action in (
  'ban', 'unban', 'report_status', 'report_note',
  'ad_create', 'ad_update', 'ad_activate', 'ad_deactivate', 'ad_delete', 'ad_settings',
  'photo_delete'));

-- Storage policies look photos up by path.
create index if not exists idx_photos_storage_path on public.photos(storage_path);
create index if not exists idx_photos_thumb_path on public.photos(thumb_path) where thumb_path is not null;
create index if not exists idx_reports_event on public.reports(event_id) where event_id is not null;
create index if not exists idx_reports_photo on public.reports(photo_id) where photo_id is not null;

-- ---------------------------------------------------------------------
-- 2. Reading: reported photos, and the photos of a reported event
-- ---------------------------------------------------------------------
create or replace function public.admin_can_read_reported_photo(p_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() and (
    exists (
      select 1 from public.reports r
      where r.target_type = 'photo'
        and (r.snapshot ->> 'storage_path' = p_path or r.snapshot ->> 'thumb_path' = p_path)
    )
    or exists (
      select 1
      from public.photos p
      join public.rendezvous rv on rv.id = p.rendezvous_id
      join public.reports r on r.event_id = rv.event_id
      where (p.storage_path = p_path or p.thumb_path = p_path)
    )
  )
$$;
revoke execute on function public.admin_can_read_reported_photo(text) from public, anon;
grant execute on function public.admin_can_read_reported_photo(text) to authenticated;

-- Photos of an event (every member's copy), only once the event or one of
-- its photos was reported. Newest first.
create or replace function public.admin_list_event_photos(p_event uuid)
returns table (
  id uuid, user_id uuid, username text, display_name text,
  storage_path text, thumb_path text, caption text, created_at timestamptz,
  reports_count integer
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  perform public.require_admin();
  if p_event is null or not exists (select 1 from public.reports r where r.event_id = p_event) then
    return;
  end if;
  return query
  select p.id, p.user_id, pr.username, coalesce(nullif(trim(pr.display_name), ''), pr.username),
         p.storage_path, p.thumb_path, p.caption, p.created_at,
         (select count(*) from public.reports x where x.photo_id = p.id)::int
  from public.photos p
  join public.rendezvous rv on rv.id = p.rendezvous_id
  left join public.profiles pr on pr.id = p.user_id
  where rv.event_id = p_event
  order by p.created_at desc
  limit 200;
end;
$$;

-- ---------------------------------------------------------------------
-- 3. Removing a photo
-- ---------------------------------------------------------------------
-- p_report: the report that led to it (optional); p_reason: kept in the log.
-- Returns the paths, for the website to delete the files.
create or replace function public.admin_delete_photo(p_photo uuid, p_report uuid default null, p_reason text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := public.require_admin();
  ph public.photos%rowtype;
  v_event uuid;
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  select * into ph from public.photos where id = p_photo for update;
  if not found then raise exception 'seeu:photo_not_found'; end if;
  v_event := (select rv.event_id from public.rendezvous rv where rv.id = ph.rendezvous_id);

  -- Every pending report on this photo is settled (done before the delete:
  -- reports.photo_id is set to null with it).
  update public.reports
  set status = 'actioned', reviewed_by = me, reviewed_at = now()
  where status = 'pending' and (photo_id = ph.id or id = p_report);

  delete from public.photos where id = ph.id;

  insert into public.admin_actions (admin_id, action, target_user, report_id, details)
  values (me, 'photo_delete', ph.user_id,
          case when p_report is not null and exists (select 1 from public.reports where id = p_report) then p_report end,
          jsonb_strip_nulls(jsonb_build_object(
            'photo_id', ph.id, 'event_id', v_event, 'storage_path', ph.storage_path,
            'thumb_path', ph.thumb_path, 'caption', ph.caption, 'reason', left(v_reason, 500))));

  return jsonb_build_object('storage_path', ph.storage_path, 'thumb_path', ph.thumb_path);
end;
$$;

-- The website deletes the files with the admin's session: only those of a
-- photo an admin removed (the row is gone by then, the journal remembers).
create or replace function public.admin_can_delete_photo_file(p_path text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin() and exists (
    select 1 from public.admin_actions a
    where a.action = 'photo_delete'
      and (a.details ->> 'storage_path' = p_path or a.details ->> 'thumb_path' = p_path)
  )
$$;
revoke execute on function public.admin_can_delete_photo_file(text) from public, anon;
grant execute on function public.admin_can_delete_photo_file(text) to authenticated;

-- The Storage API reads the object before deleting it: both policies apply.
drop policy if exists "photos_storage_select_removed" on storage.objects;
create policy "photos_storage_select_removed" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and public.admin_can_delete_photo_file(name));
drop policy if exists "photos_storage_delete_admin" on storage.objects;
create policy "photos_storage_delete_admin" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and public.admin_can_delete_photo_file(name));

-- ---------------------------------------------------------------------
-- 4. Dashboard history
-- ---------------------------------------------------------------------
create table if not exists public.admin_stats_days (
  day date primary key,          -- a day in Europe/Paris
  new_users integer not null,
  active_users integer not null,
  sessions integer not null,
  computed_at timestamptz not null default now()
);
alter table public.admin_stats_days enable row level security;
revoke all on public.admin_stats_days from anon, authenticated;

-- Figures of one day (the same definitions as before).
create or replace function public.admin_stats_day_live(p_day date, p_tz text)
returns table (new_users integer, active_users integer, sessions integer)
language sql
stable
security definer
set search_path = public
as $$
  with b as (
    select (p_day)::timestamp at time zone p_tz as t0, (p_day + 1)::timestamp at time zone p_tz as t1
  )
  select (select count(*) from public.profiles p, b where p.created_at >= b.t0 and p.created_at < b.t1)::int,
         (select count(distinct s.user_id) from public.app_sessions s, b where s.started_at < b.t1 and s.last_seen_at >= b.t0)::int,
         (select count(*) from public.app_sessions s, b where s.started_at >= b.t0 and s.started_at < b.t1)::int
$$;
revoke execute on function public.admin_stats_day_live(date, text) from public, anon, authenticated;

-- Stores the last p_days closed days (yesterday and before). The nightly
-- job redoes the last 3: a session still open at midnight changes them.
create or replace function public.admin_stats_rollup(p_days integer default 3)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Europe/Paris')::date;
  v_count integer;
begin
  insert into public.admin_stats_days (day, new_users, active_users, sessions, computed_at)
  select g::date, l.new_users, l.active_users, l.sessions, now()
  from generate_series(v_today - greatest(coalesce(p_days, 3), 1), v_today - 1, interval '1 day') g
  cross join lateral public.admin_stats_day_live(g::date, 'Europe/Paris') l
  on conflict (day) do update
    set new_users = excluded.new_users, active_users = excluded.active_users,
        sessions = excluded.sessions, computed_at = excluded.computed_at;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
revoke execute on function public.admin_stats_rollup(integer) from public, anon, authenticated;

-- Same result as before; stored days are read, the rest computed.
create or replace function public.admin_stats_daily(p_days integer default 30, p_tz text default 'Europe/Paris')
returns table (day date, new_users integer, active_users integer, sessions integer)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_tz text := public.safe_tz(coalesce(p_tz, 'Europe/Paris'));
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 366);
  v_today date := (now() at time zone v_tz)::date;
  v_stored boolean := v_tz = 'Europe/Paris';
begin
  perform public.require_admin();
  return query
  with d as (
    select g::date as day from generate_series(v_today - (v_days - 1), v_today, interval '1 day') g
  )
  select d.day,
         coalesce(s.new_users, l.new_users),
         coalesce(s.active_users, l.active_users),
         coalesce(s.sessions, l.sessions)
  from d
  left join public.admin_stats_days s on v_stored and s.day = d.day and d.day < v_today
  left join lateral (
    select * from public.admin_stats_day_live(d.day, v_tz) where s.day is null
  ) l on true
  order by d.day;
end;
$$;

-- Backfill (sessions are kept 400 days), then every night at 03:40 UTC
-- (after midnight in Paris, summer and winter).
select public.admin_stats_rollup(400);

do $$
begin
  if exists (select 1 from cron.job where jobname = 'seeu-admin-stats') then
    perform cron.unschedule('seeu-admin-stats');
  end if;
end
$$;
select cron.schedule('seeu-admin-stats', '40 3 * * *', 'select public.admin_stats_rollup(3)');

-- ---------------------------------------------------------------------
-- 5. Grants
-- ---------------------------------------------------------------------
do $$
declare
  f text;
begin
  foreach f in array array[
    'admin_list_event_photos(uuid)',
    'admin_delete_photo(uuid, uuid, text)',
    'admin_stats_daily(integer, text)'
  ] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end
$$;

notify pgrst, 'reload schema';
