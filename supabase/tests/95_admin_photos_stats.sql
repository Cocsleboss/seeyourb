-- 0017: admins remove photos (reported photo, photos of a reported event), stored dashboard days.
-- Run after 92 (hugo is the admin, gus reported dana's photo p.jpg on PubD; PubD itself was reported).
create or replace function pg_temp.as_user(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create or replace function pg_temp.expect_error(q text, code text) returns text language plpgsql as $$
begin execute q; return 'NO ERROR (expected ' || code || ')';
exception when others then return case when sqlerrm like '%' || code || '%' then 'ok' else 'WRONG: ' || sqlerrm end; end $$;
create or replace function pg_temp.check(label text, ok boolean) returns text language sql as $$
  select label || ': ' || case when ok then 'ok' else 'WRONG' end $$;
-- deletes storage objects whose name matches, as the current role; returns how many went
create or replace function pg_temp.rm(pattern text) returns integer language plpgsql as $$
declare n integer; begin delete from storage.objects where name like pattern; get diagnostics n = row_count; return n; end $$;

-- a second photo on PubD, not reported (thumbnail too)
insert into photos(id, user_id, rendezvous_id, storage_path, thumb_path) values
 ('70000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000d',
  (select id from rendezvous where title='PubD' and user_id='00000000-0000-0000-0000-00000000000d'),
  '00000000-0000-0000-0000-00000000000d/q.jpg', '00000000-0000-0000-0000-00000000000d/q_t.jpg');
insert into storage.objects(bucket_id, name) values
 ('photos', '00000000-0000-0000-0000-00000000000d/q.jpg'), ('photos', '00000000-0000-0000-0000-00000000000d/q_t.jpg');
grant delete on storage.objects to authenticated;
-- the photo report of 92 back to pending (other tests may have settled it)
update reports set status = 'pending', reviewed_by = null, reviewed_at = null where target_type = 'photo';

create temp table rp as select id from reports where target_type = 'photo' limit 1;
grant select on rp to authenticated;

set role authenticated;
-- ===== refused to non-admins
select pg_temp.as_user('00000000-0000-0000-0000-000000000010');
select 'user_lists_photos' as k, pg_temp.expect_error($q$select * from admin_list_event_photos((select id from events where title='PubD'))$q$, 'not_admin') as r;
select 'user_deletes_photo' as k, pg_temp.expect_error($q$select admin_delete_photo('70000000-0000-0000-0000-000000000002')$q$, 'not_admin') as r;
select pg_temp.check('user_cannot_delete_file', pg_temp.rm('%q.jpg') = 0);

-- ===== admin: photos of the reported event, readable
select pg_temp.as_user('00000000-0000-0000-0000-000000000011');
select pg_temp.check('event_photos', (select count(*) = 2 and bool_or(reports_count = 1) from admin_list_event_photos((select id from events where title='PubD'))));
select pg_temp.check('unreported_event_none', (select count(*) = 0 from admin_list_event_photos((select id from events where title='PrivD'))));
select pg_temp.check('admin_reads_event_photo', (select count(*) from storage.objects where name like '%/q%.jpg') = 2);
select pg_temp.check('no_file_delete_before', pg_temp.rm('%/q%.jpg') = 0);

-- ===== remove the reported photo from its report
select pg_temp.check('paths_returned', (select j->>'storage_path' like '%p.jpg' from (select admin_delete_photo('70000000-0000-0000-0000-000000000001', (select id from rp), 'Nudité') j) x));
select pg_temp.check('photo_gone', not exists (select 1 from admin_list_event_photos((select id from events where title='PubD')) where id = '70000000-0000-0000-0000-000000000001'));
select pg_temp.check('report_actioned', (select status = 'actioned' and reviewed_by_username = 'hugo' from admin_list_reports('all', null, (select id from rp))));
select pg_temp.check('logged', (select action = 'photo_delete' and details->>'reason' = 'Nudité' and report_id = (select id from rp)
  from admin_list_actions() order by created_at desc limit 1));
select pg_temp.check('admin_deletes_file', pg_temp.rm('%/p.jpg') = 1);
select 'again' as k, pg_temp.expect_error($q$select admin_delete_photo('70000000-0000-0000-0000-000000000001')$q$, 'photo_not_found') as r;

-- ===== a photo of the reported event, without a report of its own
select admin_delete_photo('70000000-0000-0000-0000-000000000002', null, null);
select pg_temp.check('event_photo_files', pg_temp.rm('%/q%.jpg') = 2);

-- ===== dashboard: stored days give the same figures as the live ones
reset role;
select pg_temp.check('backfilled', (select count(*) >= 1 from admin_stats_days));
update admin_stats_days set sessions = 99 where day = (now() at time zone 'Europe/Paris')::date - 1;
set role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-000000000011');
select pg_temp.check('daily_reads_stored', (select count(*) = 7 and max(sessions) = 99 from admin_stats_daily(7)));
select pg_temp.check('today_live', (select sessions < 99 from admin_stats_daily(1)));
select pg_temp.check('other_tz_live', (select max(sessions) < 99 from admin_stats_daily(7, 'America/New_York')));
reset role;
select pg_temp.check('rollup_3_days', admin_stats_rollup(3) = 3);
select pg_temp.check('rollup_fixes', (select sessions < 99 from admin_stats_days where day = (now() at time zone 'Europe/Paris')::date - 1));
set role authenticated;
select pg_temp.check('rollup_private', (select pg_temp.expect_error($q$select admin_stats_rollup(1)$q$, 'permission denied') = 'ok'));
select pg_temp.check('table_private', (select pg_temp.expect_error($q$select * from admin_stats_days$q$, 'permission denied') = 'ok'));
reset role;
