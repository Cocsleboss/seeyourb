-- =====================================================================
--  SeeU — migration 0019: admins need two-factor authentication
--  * is_admin() is now true only for a session verified with a second
--    factor (JWT claim aal = 'aal2', Supabase Auth MFA / TOTP). A stolen
--    admin password alone no longer opens any admin_* RPC, policy or the
--    partner-ads bucket, whether through the website or the raw API.
--  * admin_mfa_status(): lets the website's login page know, right after
--    the password step, whether the account is an admin and still has to
--    enrol or verify its authenticator app. Only about the caller.
--  * The app never calls admin functions: nothing changes for users.
--  * Order: apply this migration, then deploy the website version that
--    has /admin/mfa (in between, admins can't open /admin). Re-runnable.
--  * Rollback: run the is_admin() of migration 0012 again.
-- =====================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null
     and coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
     and exists (
       select 1 from public.admins a join public.profiles p on p.id = a.user_id
       where a.user_id = auth.uid() and p.banned_at is null
     )
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 'not_admin' | 'needs_mfa' (admin, session not verified with a 2nd factor) | 'ok'
create or replace function public.admin_mfa_status()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when auth.uid() is null or not exists (
      select 1 from public.admins a join public.profiles p on p.id = a.user_id
      where a.user_id = auth.uid() and p.banned_at is null
    ) then 'not_admin'
    when coalesce(auth.jwt() ->> 'aal', '') = 'aal2' then 'ok'
    else 'needs_mfa'
  end
$$;
revoke execute on function public.admin_mfa_status() from public;
grant execute on function public.admin_mfa_status() to authenticated;
