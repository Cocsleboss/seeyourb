-- 0016: partner ads. Run after 92 (hugo is the admin there).
-- nia lives in Brussels, oto has no home city, hugo creates the ads.
create or replace function pg_temp.as_user(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create or replace function pg_temp.expect_error(q text, code text) returns text language plpgsql as $$
begin execute q; return 'NO ERROR (expected ' || code || ')';
exception when others then return case when sqlerrm like '%' || code || '%' then 'ok' else 'WRONG: ' || sqlerrm end; end $$;
create or replace function pg_temp.check(label text, ok boolean) returns text language sql as $$
  select label || ': ' || case when ok then 'ok' else 'WRONG' end $$;

insert into auth.users(id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000b1','nia@x.fr','{"username":"nia","display_name":"Nia"}'),
 ('00000000-0000-0000-0000-0000000000b2','oto@x.fr','{"username":"oto","display_name":"Oto"}');
update profiles set home_city = 'Bruxelles', home_lat = 50.85, home_lng = 4.35 where id = '00000000-0000-0000-0000-0000000000b1';
insert into public.admins(user_id, note) values ('00000000-0000-0000-0000-000000000011', 'tests') on conflict do nothing;

drop table if exists pg_temp.t; create temp table t(k text primary key, v text);
grant all on t to public;

-- ===== A. Only admins manage ads
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select 'nia_save' as k, pg_temp.expect_error($q$select admin_save_ad('{"title":"X","lat":50,"lng":4}')$q$, 'not_admin') as r;
select 'nia_list' as k, pg_temp.expect_error($q$select * from admin_list_ads()$q$, 'not_admin') as r;
select 'nia_settings' as k, pg_temp.expect_error($q$select admin_update_ad_settings('{"ads_enabled":false}')$q$, 'not_admin') as r;
set role authenticated;
select 'nia_table' as k, pg_temp.expect_error($q$select * from partner_ads$q$, 'permission denied') as r;
reset role;

select pg_temp.as_user('00000000-0000-0000-0000-000000000011');   -- hugo, admin
select 'no_title' as k, pg_temp.expect_error($q$select admin_save_ad('{"lat":50,"lng":4}')$q$, 'ad_title_required') as r;
select 'no_place' as k, pg_temp.expect_error($q$select admin_save_ad('{"title":"X"}')$q$, 'ad_place_required') as r;
select 'bad_dates' as k, pg_temp.expect_error($q$select admin_save_ad('{"title":"X","lat":50,"lng":4,"starts_at":"2030-01-02","ends_at":"2030-01-01"}')$q$, 'ad_bad_dates') as r;
select 'bad_placement' as k, pg_temp.expect_error($q$select admin_save_ad('{"title":"X","lat":50,"lng":4,"placements":["chat"]}')$q$, 'bad_answer') as r;
insert into t select 'belga', admin_save_ad(jsonb_build_object('title', 'Café Belga', 'category', 'cafe', 'place_name', 'Café Belga',
  'address', 'Place Flagey 18, Ixelles', 'city', 'Bruxelles', 'country', 'Belgique', 'lat', 50.8274, 'lng', 4.3723,
  'website', 'cafebelga.be', 'instagram', '@cafebelga', 'radius_km', 15));
insert into t select 'bar', admin_save_ad(jsonb_build_object('title', 'Bar Bxl', 'category', 'bar', 'city', 'Bruxelles',
  'lat', 50.846, 'lng', 4.352, 'placements', jsonb_build_array('feed'), 'weight', 5));
insert into t select 'gand', admin_save_ad(jsonb_build_object('title', 'Gand Café', 'category', 'cafe', 'city', 'Gent', 'lat', 51.054, 'lng', 3.717));
insert into t select 'later', admin_save_ad(jsonb_build_object('title', 'Plus tard', 'city', 'Bruxelles', 'lat', 50.85, 'lng', 4.35,
  'starts_at', now() + interval '3 days'));
insert into t select 'old', admin_save_ad(jsonb_build_object('title', 'Fini', 'city', 'Bruxelles', 'lat', 50.85, 'lng', 4.35,
  'starts_at', now() - interval '10 days', 'ends_at', now() - interval '1 day'));
select pg_temp.check('website_normalized', (select website = 'https://cafebelga.be' and instagram = 'cafebelga' from partner_ads where title = 'Café Belga'));
select pg_temp.check('defaults', (select radius_km = 20 and weight = 1 and active and cardinality(placements) = 5 and created_by = '00000000-0000-0000-0000-000000000011' from partner_ads where title = 'Gand Café'));
select pg_temp.check('logged_create', (select count(*) from admin_actions where action = 'ad_create') = 5);
-- update keeps what is not sent
select admin_save_ad(jsonb_build_object('id', (select v from t where k='belga'), 'description', 'Brunch le dimanche'));
select pg_temp.check('partial_update', (select description = 'Brunch le dimanche' and radius_km = 15 and city = 'Bruxelles' from partner_ads where title = 'Café Belga'));
select 'update_missing' as k, pg_temp.expect_error($q$select admin_save_ad('{"id":"00000000-0000-0000-0000-00000000ffff","title":"X"}')$q$, 'ad_not_found') as r;
select 'statuses' as k, string_agg((ad->>'title') || ':' || (ad->>'status'), ', ' order by ad->>'title') from admin_list_ads();
select pg_temp.check('filter_scheduled', (select count(*) from admin_list_ads('scheduled')) = 1);
select pg_temp.check('filter_query_city', (select count(*) from admin_list_ads('all', 'gent')) = 1);
select pg_temp.check('total_count', (select max(total_count) from admin_list_ads('all', null, null, null, 2)) = 5);

-- ===== B. The app: near a point, else home city
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select 'near_flagey' as k, string_agg(x->>'title', ', ' order by x->>'title') from partner_ads_near(50.83, 4.37) x;
select pg_temp.check('home_fallback', (select count(*) from partner_ads_near()) = 2);
select pg_temp.check('placement_filter', (select count(*) from partner_ads_near(null, null, 'rdv_form')) = 1);
select pg_temp.check('in_gent', (select string_agg(x->>'title', ',') from partner_ads_near(51.05, 3.72) x) = 'Gand Café');
select pg_temp.check('far_away_empty', (select count(*) from partner_ads_near(48.85, 2.35)) = 0);
select pg_temp.check('no_admin_fields', (select bool_and(not (x ? 'created_by') and not (x ? 'weight') and x ? 'km') from partner_ads_near() x));
select 'bad_placement_app' as k, pg_temp.expect_error($q$select partner_ads_near(null, null, 'chat')$q$, 'bad_answer') as r;
select 'search_nearest_first' as k, string_agg(x->>'title' || '@' || (x->>'km'), ', ') from partner_ads_search(50.846, 4.352) x;
select pg_temp.check('search_category', (select count(*) from partner_ads_search(null, null, null, 'bar')) = 1);
select pg_temp.check('search_text', (select count(*) from partner_ads_search(null, null, 'brunch')) = 1);
select pg_temp.check('get_one', get_partner_ad((select v::uuid from t where k='gand'))->>'city' = 'Gent');
select pg_temp.check('get_scheduled_null', get_partner_ad((select v::uuid from t where k='later')) is null);
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b2');   -- no home city, no position
select pg_temp.check('no_position_empty', (select count(*) from partner_ads_near()) = 0);
select pg_temp.check('oto_with_position', (select count(*) from partner_ads_near(50.85, 4.35)) = 2);

-- counters
select track_ad((select v::uuid from t where k='belga'), 'impression');
select track_ad((select v::uuid from t where k='belga'), 'impression');
select track_ad((select v::uuid from t where k='belga'), 'click');
select track_ad((select v::uuid from t where k='belga'), 'rdv_created');
select track_ad('00000000-0000-0000-0000-00000000ffff', 'click');   -- unknown ad: ignored
select 'bad_kind' as k, pg_temp.expect_error($q$select track_ad((select v::uuid from t where k='belga'), 'like')$q$, 'bad_answer') as r;
set role authenticated;
select 'oto_reads_stats' as k, pg_temp.expect_error($q$select * from ad_stats_daily$q$, 'permission denied') as r;
reset role;
select pg_temp.check('settings_app', (get_ad_settings()->>'feed_every')::int = 6);

-- anonymous: nothing
set role anon;
select 'anon_near' as k, pg_temp.expect_error($q$select partner_ads_near(50.85, 4.35)$q$, 'permission denied') as r;
select 'anon_track' as k, pg_temp.expect_error($q$select track_ad(null, 'click')$q$, 'permission denied') as r;
reset role;

-- ===== C. Admin: stats, switches, delete
select pg_temp.as_user('00000000-0000-0000-0000-000000000011');
select pg_temp.check('stats_30d', (select (admin_get_ad((select v::uuid from t where k='belga'))->'stats_30d') = '{"impression":2,"click":1,"website":0,"directions":0,"rdv_created":1}'::jsonb));
select pg_temp.check('stats_days', (select count(*) = 7 and sum(impressions) = 2 and sum(rdv_created) = 1 from admin_ad_stats((select v::uuid from t where k='belga'), 7)));
select pg_temp.check('stats_all_ads', (select sum(clicks) from admin_ad_stats()) = 1);
select admin_set_ad_active((select v::uuid from t where k='bar'), false);
select pg_temp.check('disabled_status', admin_get_ad((select v::uuid from t where k='bar'))->>'status' = 'disabled');
select admin_update_ad_settings('{"feed_every": 8}');
select pg_temp.check('settings_logged', (select count(*) from admin_actions where action in ('ad_settings', 'ad_deactivate')) = 2);
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select pg_temp.check('bar_hidden', (select count(*) from partner_ads_near()) = 1);
select pg_temp.as_user('00000000-0000-0000-0000-000000000011');
select admin_update_ad_settings('{"partners_enabled": false}');
select pg_temp.as_user('00000000-0000-0000-0000-0000000000b1');
select pg_temp.check('partners_off', (select count(*) from partner_ads_near()) = 0 and (select count(*) from partner_ads_search()) = 0);
select pg_temp.check('settings_seen', (get_ad_settings()->>'partners_enabled')::boolean = false and (get_ad_settings()->>'feed_every')::int = 8);
select pg_temp.as_user('00000000-0000-0000-0000-000000000011');
select admin_update_ad_settings('{"partners_enabled": true, "feed_every": 6}');
update partner_ads set image_path = 'belga.webp' where id = (select v::uuid from t where k='belga');
select pg_temp.check('delete_returns_image', admin_delete_ad((select v::uuid from t where k='belga')) = 'belga.webp');
select pg_temp.check('stats_gone', not exists (select 1 from ad_stats_daily where ad_id = (select v::uuid from t where k='belga')));
select 'delete_again' as k, pg_temp.expect_error($q$select admin_delete_ad((select v::uuid from t where k='belga'))$q$, 'ad_not_found') as r;
select 'journal' as k, string_agg(action, ',' order by action) from admin_list_actions(50, 0) where action like 'ad%';
-- leave the shared users clean for later files
delete from partner_ads;
