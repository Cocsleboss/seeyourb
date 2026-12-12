-- 0019: admins need a session verified with a second factor (aal2). After 92 (hugo is the admin).
create or replace function pg_temp.as_user(u text, aal text default 'aal1') returns void language sql as $$
  select set_config('request.jwt.claim.sub', u, false), set_config('request.jwt.claims', json_build_object('sub', u, 'aal', aal)::text, false) $$;
create or replace function pg_temp.expect_error(q text, code text) returns text language plpgsql as $$
begin execute q; return 'NO ERROR (expected ' || code || ')';
exception when others then return case when sqlerrm like '%' || code || '%' then 'ok' else 'WRONG: ' || sqlerrm end; end $$;
create or replace function pg_temp.check(label text, ok boolean) returns text language sql as $$
  select label || ': ' || case when ok then 'ok' else 'WRONG' end $$;
set role authenticated;

-- ===== admin, password only (aal1)
select pg_temp.as_user('00000000-0000-0000-0000-000000000011', 'aal1');
select pg_temp.check('aal1_not_admin', not is_admin());
select pg_temp.check('aal1_status', admin_mfa_status() = 'needs_mfa');
select 'aal1_rpc' as k, pg_temp.expect_error($q$select admin_stats()$q$, 'not_admin') as r;

-- ===== admin, second factor verified (aal2)
select pg_temp.as_user('00000000-0000-0000-0000-000000000011', 'aal2');
select pg_temp.check('aal2_admin', is_admin());
select pg_temp.check('aal2_status', admin_mfa_status() = 'ok');
select pg_temp.check('aal2_rpc', admin_stats() is not null);

-- ===== someone else, even with aal2
select pg_temp.as_user('00000000-0000-0000-0000-000000000010', 'aal2');
select pg_temp.check('other_not_admin', not is_admin());
select pg_temp.check('other_status', admin_mfa_status() = 'not_admin');

-- ===== banned admin
reset role;
update profiles set banned_at = now() where id = '00000000-0000-0000-0000-000000000011';
set role authenticated;
select pg_temp.as_user('00000000-0000-0000-0000-000000000011', 'aal2');
select pg_temp.check('banned_status', admin_mfa_status() = 'not_admin');
reset role;
update profiles set banned_at = null where id = '00000000-0000-0000-0000-000000000011';

-- ===== 0018: buckets only take JPEG
select pg_temp.check('buckets_jpeg', (select bool_and(allowed_mime_types = array['image/jpeg']) from storage.buckets where id in ('photos', 'avatars')));
