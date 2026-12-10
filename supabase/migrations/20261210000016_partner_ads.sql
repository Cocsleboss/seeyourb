-- =====================================================================
--  SeeU — migration 0016: partner ads (cafés, bars, parties…) and ad settings
--  * partner_ads: created by admins on the website (image, description,
--    address, website…). Shown to a user when its point is within
--    radius_km of the position the app sends (the device, or the place of
--    the rendezvous being created), else of the user's home city.
--    No partner around → the app falls back to Google / Meta ads.
--  * Image: public bucket "partner-ads", written by admins only (with their
--    own session: the website never uses the service_role key).
--  * App RPCs: get_ad_settings(), partner_ads_near() (banners, rotation),
--    partner_ads_search() (the "Partenaires" carousel, city search),
--    get_partner_ad(), track_ad() (daily counters, no user id).
--  * Admin RPCs: admin_list_ads, admin_get_ad, admin_save_ad,
--    admin_set_ad_active, admin_delete_ad, admin_ad_stats,
--    admin_update_ad_settings. Logged in admin_actions.
--  * ad_settings: one row, switches read by the app at launch.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Partner ads
-- ---------------------------------------------------------------------
create table if not exists public.partner_ads (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 80),
  description text check (char_length(description) <= 1000),
  category text not null default 'other'
    check (category in ('cafe', 'bar', 'party', 'restaurant', 'activity', 'culture', 'other')),
  -- path in the public "partner-ads" bucket
  image_path text check (char_length(image_path) <= 300),
  place_name text check (char_length(place_name) <= 120),
  address text check (char_length(address) <= 200),
  city text check (char_length(city) <= 120),
  country text check (char_length(country) <= 80),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  radius_km integer not null default 20 check (radius_km between 1 and 300),
  website text check (char_length(website) <= 500 and website ~* '^https?://'),
  phone text check (char_length(phone) <= 40),
  instagram text check (char_length(instagram) <= 100),
  placements text[] not null default '{feed,agenda,rdv_form,public_event,history}'
    check (placements <@ array['feed', 'agenda', 'rdv_form', 'public_event', 'history']::text[]),
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean not null default true,
  -- 1–10: how often it comes up compared to the others around
  weight integer not null default 1 check (weight between 1 and 10),
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create index if not exists idx_partner_ads_live on public.partner_ads(active, starts_at, ends_at);
create index if not exists idx_partner_ads_created on public.partner_ads(created_at desc);
alter table public.partner_ads enable row level security;
revoke all on public.partner_ads from anon, authenticated;

-- Live = switched on and within its dates.
create or replace function public.partner_ad_status(a public.partner_ads)
returns text
language sql
stable
as $$
  select case
    when not a.active then 'disabled'
    when a.ends_at is not null and a.ends_at <= now() then 'expired'
    when a.starts_at is not null and a.starts_at > now() then 'scheduled'
    else 'active'
  end
$$;

-- ---------------------------------------------------------------------
-- 2. Daily counters (no user id)
-- ---------------------------------------------------------------------
create table if not exists public.ad_stats_daily (
  ad_id uuid not null references public.partner_ads(id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('impression', 'click', 'website', 'directions', 'rdv_created')),
  count integer not null default 0,
  primary key (ad_id, day, kind)
);
alter table public.ad_stats_daily enable row level security;
revoke all on public.ad_stats_daily from anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Settings (one row)
-- ---------------------------------------------------------------------
create table if not exists public.ad_settings (
  id boolean primary key default true check (id),
  ads_enabled boolean not null default true,       -- master switch
  partners_enabled boolean not null default true,  -- our partners
  networks_enabled boolean not null default true,  -- Google / Meta (AdMob)
  feed_first integer not null default 3 check (feed_first between 1 and 50),
  feed_every integer not null default 6 check (feed_every between 2 and 50),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
insert into public.ad_settings (id) values (true) on conflict (id) do nothing;
alter table public.ad_settings enable row level security;
revoke all on public.ad_settings from anon, authenticated;

create or replace function public.get_ad_settings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'ads_enabled', s.ads_enabled, 'partners_enabled', s.partners_enabled,
    'networks_enabled', s.networks_enabled, 'feed_first', s.feed_first, 'feed_every', s.feed_every,
    'updated_at', s.updated_at)
  from public.ad_settings s
$$;
revoke execute on function public.get_ad_settings() from public;
grant execute on function public.get_ad_settings() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 4. Image bucket: public read, admins write
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('partner-ads', 'partner-ads', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
                               allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "partner_ads_storage_select_admin" on storage.objects;
create policy "partner_ads_storage_select_admin" on storage.objects for select to authenticated
  using (bucket_id = 'partner-ads' and public.is_admin());
drop policy if exists "partner_ads_storage_insert_admin" on storage.objects;
create policy "partner_ads_storage_insert_admin" on storage.objects for insert to authenticated
  with check (bucket_id = 'partner-ads' and public.is_admin());
drop policy if exists "partner_ads_storage_update_admin" on storage.objects;
create policy "partner_ads_storage_update_admin" on storage.objects for update to authenticated
  using (bucket_id = 'partner-ads' and public.is_admin())
  with check (bucket_id = 'partner-ads' and public.is_admin());
drop policy if exists "partner_ads_storage_delete_admin" on storage.objects;
create policy "partner_ads_storage_delete_admin" on storage.objects for delete to authenticated
  using (bucket_id = 'partner-ads' and public.is_admin());

-- ---------------------------------------------------------------------
-- 5. App side
-- ---------------------------------------------------------------------

-- What the app needs to show an ad (no admin fields).
create or replace function public.partner_ad_json(a public.partner_ads, p_km double precision)
returns jsonb
language sql
stable
as $$
  select jsonb_build_object(
    'id', a.id, 'title', a.title, 'description', a.description, 'category', a.category,
    'image_path', a.image_path, 'place_name', a.place_name, 'address', a.address,
    'city', a.city, 'country', a.country, 'lat', a.lat, 'lng', a.lng,
    'website', a.website, 'phone', a.phone, 'instagram', a.instagram,
    'km', case when p_km is null then null else round(p_km::numeric, 1) end)
$$;
revoke execute on function public.partner_ad_json(public.partner_ads, double precision) from public, anon, authenticated;

-- Banners: live partners whose area covers (p_lat, p_lng) — or my home city
-- when the app sends no position — for one placement. Weighted random order,
-- so the app can rotate. Empty when partners are switched off.
create or replace function public.partner_ads_near(
  p_lat double precision default null, p_lng double precision default null,
  p_placement text default null, p_limit integer default 10)
returns setof jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_lat double precision := p_lat;
  v_lng double precision := p_lng;
begin
  if auth.uid() is null then raise exception 'seeu:not_authenticated'; end if;
  if p_placement is not null and p_placement not in ('feed', 'agenda', 'rdv_form', 'public_event', 'history') then
    raise exception 'seeu:bad_answer';
  end if;
  if not exists (select 1 from public.ad_settings where ads_enabled and partners_enabled) then return; end if;
  if v_lat is null or v_lng is null or v_lat not between -90 and 90 or v_lng not between -180 and 180 then
    select p.home_lat, p.home_lng into v_lat, v_lng from public.profiles p where p.id = auth.uid();
  end if;
  if v_lat is null or v_lng is null then return; end if;
  return query
  select public.partner_ad_json(x.a, x.km)
  from (
    select a, public.distance_km(a.lat, a.lng, v_lat, v_lng) as km
    from public.partner_ads a
    where public.partner_ad_status(a) = 'active'
      and (p_placement is null or p_placement = any(a.placements))
  ) x
  where x.km <= (x.a).radius_km
  order by power(random(), 1.0 / (x.a).weight) desc
  limit least(greatest(coalesce(p_limit, 10), 1), 30);
end;
$$;
revoke execute on function public.partner_ads_near(double precision, double precision, text, integer) from public, anon;
grant execute on function public.partner_ads_near(double precision, double precision, text, integer) to authenticated;

-- The "Partenaires" screen: live partners covering (p_lat, p_lng) (a searched
-- city, or my home when null), nearest first, filtered by text / category.
-- Shown even where partners aren't placed as banners; still none when
-- partners are switched off.
create or replace function public.partner_ads_search(
  p_lat double precision default null, p_lng double precision default null,
  p_query text default null, p_category text default null,
  p_limit integer default 30, p_offset integer default 0)
returns setof jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_lat double precision := p_lat;
  v_lng double precision := p_lng;
  v_q text := nullif(trim(coalesce(p_query, '')), '');
begin
  if auth.uid() is null then raise exception 'seeu:not_authenticated'; end if;
  if not exists (select 1 from public.ad_settings where ads_enabled and partners_enabled) then return; end if;
  if v_lat is null or v_lng is null or v_lat not between -90 and 90 or v_lng not between -180 and 180 then
    select p.home_lat, p.home_lng into v_lat, v_lng from public.profiles p where p.id = auth.uid();
  end if;
  if v_lat is null or v_lng is null then return; end if;
  return query
  select public.partner_ad_json(x.a, x.km)
  from (
    select a, public.distance_km(a.lat, a.lng, v_lat, v_lng) as km
    from public.partner_ads a
    where public.partner_ad_status(a) = 'active'
      and (p_category is null or a.category = p_category)
      and (v_q is null or a.title ilike '%' || v_q || '%' or a.place_name ilike '%' || v_q || '%'
           or a.description ilike '%' || v_q || '%')
  ) x
  where x.km <= (x.a).radius_km
  order by x.km, (x.a).title
  limit least(greatest(coalesce(p_limit, 30), 1), 100)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;
revoke execute on function public.partner_ads_search(double precision, double precision, text, text, integer, integer) from public, anon;
grant execute on function public.partner_ads_search(double precision, double precision, text, text, integer, integer) to authenticated;

-- One live partner (a shared link, or the carousel opened on it).
create or replace function public.get_partner_ad(p_id uuid, p_lat double precision default null, p_lng double precision default null)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select public.partner_ad_json(a,
           case when p_lat is null or p_lng is null then null else public.distance_km(a.lat, a.lng, p_lat, p_lng) end)
  from public.partner_ads a
  where a.id = p_id and auth.uid() is not null and public.partner_ad_status(a) = 'active'
    and exists (select 1 from public.ad_settings where ads_enabled and partners_enabled)
$$;
revoke execute on function public.get_partner_ad(uuid, double precision, double precision) from public, anon;
grant execute on function public.get_partner_ad(uuid, double precision, double precision) to authenticated;

-- Counters: impression (tile seen), click (tile opened), website, directions,
-- rdv_created (a rendezvous saved from "Créer un rdv ici" / "Choisir ce lieu").
create or replace function public.track_ad(p_ad uuid, p_kind text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'seeu:not_authenticated'; end if;
  if p_kind not in ('impression', 'click', 'website', 'directions', 'rdv_created') then raise exception 'seeu:bad_answer'; end if;
  if not exists (select 1 from public.partner_ads where id = p_ad) then return; end if;
  insert into public.ad_stats_daily (ad_id, day, kind, count)
  values (p_ad, (now() at time zone 'Europe/Brussels')::date, p_kind, 1)
  on conflict (ad_id, day, kind) do update set count = public.ad_stats_daily.count + 1;
end;
$$;
revoke execute on function public.track_ad(uuid, text) from public, anon;
grant execute on function public.track_ad(uuid, text) to authenticated;

-- ---------------------------------------------------------------------
-- 6. Admin side
-- ---------------------------------------------------------------------
alter table public.admin_actions drop constraint if exists admin_actions_action_check;
alter table public.admin_actions add constraint admin_actions_action_check check (action in (
  'ban', 'unban', 'report_status', 'report_note',
  'ad_create', 'ad_update', 'ad_activate', 'ad_deactivate', 'ad_delete', 'ad_settings'));

-- Full row for the website: status and 30-day totals included.
create or replace function public.admin_ad_json(a public.partner_ads)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select to_jsonb(a) || jsonb_build_object(
    'status', public.partner_ad_status(a),
    'created_by_username', (select username from public.profiles where id = a.created_by),
    'updated_by_username', (select username from public.profiles where id = a.updated_by),
    'stats_30d', (
      select jsonb_build_object(
        'impression', coalesce(sum(s.count) filter (where s.kind = 'impression'), 0),
        'click', coalesce(sum(s.count) filter (where s.kind = 'click'), 0),
        'website', coalesce(sum(s.count) filter (where s.kind = 'website'), 0),
        'directions', coalesce(sum(s.count) filter (where s.kind = 'directions'), 0),
        'rdv_created', coalesce(sum(s.count) filter (where s.kind = 'rdv_created'), 0))
      from public.ad_stats_daily s
      where s.ad_id = a.id and s.day > (now() at time zone 'Europe/Brussels')::date - 30))
$$;
revoke execute on function public.admin_ad_json(public.partner_ads) from public, anon, authenticated;

-- p_status: all | active | scheduled | expired | disabled.
-- p_query: title, place or city (contains). Newest first.
create or replace function public.admin_list_ads(
  p_status text default 'all', p_query text default null, p_category text default null,
  p_placement text default null, p_limit integer default 50, p_offset integer default 0)
returns table (ad jsonb, total_count bigint)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_q text := nullif(trim(coalesce(p_query, '')), '');
begin
  perform public.require_admin();
  if coalesce(p_status, 'all') not in ('all', 'active', 'scheduled', 'expired', 'disabled') then raise exception 'seeu:bad_answer'; end if;
  return query
  select public.admin_ad_json(a), count(*) over ()
  from public.partner_ads a
  where (coalesce(p_status, 'all') = 'all' or public.partner_ad_status(a) = p_status)
    and (p_category is null or a.category = p_category)
    and (p_placement is null or p_placement = any(a.placements))
    and (v_q is null or a.title ilike '%' || v_q || '%' or a.place_name ilike '%' || v_q || '%'
         or a.city ilike '%' || v_q || '%')
  order by a.created_at desc
  limit least(greatest(coalesce(p_limit, 50), 1), 200)
  offset greatest(coalesce(p_offset, 0), 0);
end;
$$;

create or replace function public.admin_get_ad(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  a public.partner_ads%rowtype;
begin
  perform public.require_admin();
  select * into a from public.partner_ads where id = p_id;
  if not found then return null; end if;
  return public.admin_ad_json(a);
end;
$$;

-- Create (no "id") or update (with "id"). Keys: title, description, category,
-- image_path, place_name, address, city, country, lat, lng, radius_km,
-- website, phone, instagram, placements (array), starts_at, ends_at, active,
-- weight. On update, a missing key keeps the current value; null clears it.
-- Returns the ad's id.
create or replace function public.admin_save_ad(p jsonb)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := public.require_admin();
  v_id uuid := nullif(p ->> 'id', '')::uuid;
  a public.partner_ads%rowtype;
  v_website text;
begin
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'seeu:bad_answer'; end if;
  if v_id is not null then
    select * into a from public.partner_ads where id = v_id for update;
    if not found then raise exception 'seeu:ad_not_found'; end if;
  else
    a.id := gen_random_uuid();
    a.category := 'other';
    a.radius_km := 20;
    a.placements := '{feed,agenda,rdv_form,public_event,history}';
    a.active := true;
    a.weight := 1;
    a.created_by := me;
    a.created_at := now();
  end if;

  if p ? 'title' then a.title := nullif(trim(p ->> 'title'), ''); end if;
  if p ? 'description' then a.description := nullif(trim(p ->> 'description'), ''); end if;
  if p ? 'category' then a.category := coalesce(nullif(p ->> 'category', ''), 'other'); end if;
  if p ? 'image_path' then a.image_path := nullif(trim(p ->> 'image_path'), ''); end if;
  if p ? 'place_name' then a.place_name := nullif(trim(p ->> 'place_name'), ''); end if;
  if p ? 'address' then a.address := nullif(trim(p ->> 'address'), ''); end if;
  if p ? 'city' then a.city := nullif(trim(p ->> 'city'), ''); end if;
  if p ? 'country' then a.country := nullif(trim(p ->> 'country'), ''); end if;
  if p ? 'lat' then a.lat := (p ->> 'lat')::double precision; end if;
  if p ? 'lng' then a.lng := (p ->> 'lng')::double precision; end if;
  if p ? 'radius_km' then a.radius_km := coalesce((p ->> 'radius_km')::integer, 20); end if;
  if p ? 'website' then
    v_website := nullif(trim(p ->> 'website'), '');
    if v_website is not null and v_website !~* '^https?://' then v_website := 'https://' || v_website; end if;
    a.website := v_website;
  end if;
  if p ? 'phone' then a.phone := nullif(trim(p ->> 'phone'), ''); end if;
  if p ? 'instagram' then a.instagram := nullif(trim(leading '@' from trim(p ->> 'instagram')), ''); end if;
  if p ? 'placements' then
    if jsonb_typeof(p -> 'placements') <> 'array' then raise exception 'seeu:bad_answer'; end if;
    a.placements := array(select distinct x from jsonb_array_elements_text(p -> 'placements') x order by x);
  end if;
  if p ? 'starts_at' then a.starts_at := nullif(p ->> 'starts_at', '')::timestamptz; end if;
  if p ? 'ends_at' then a.ends_at := nullif(p ->> 'ends_at', '')::timestamptz; end if;
  if p ? 'active' then a.active := coalesce((p ->> 'active')::boolean, true); end if;
  if p ? 'weight' then a.weight := coalesce((p ->> 'weight')::integer, 1); end if;

  -- readable errors before the table constraints
  if a.title is null then raise exception 'seeu:ad_title_required'; end if;
  if a.lat is null or a.lng is null then raise exception 'seeu:ad_place_required'; end if;
  if a.ends_at is not null and a.starts_at is not null and a.ends_at <= a.starts_at then raise exception 'seeu:ad_bad_dates'; end if;
  if not (a.placements <@ array['feed', 'agenda', 'rdv_form', 'public_event', 'history']::text[]) then raise exception 'seeu:bad_answer'; end if;

  a.updated_by := me;
  a.updated_at := now();
  if v_id is null then
    insert into public.partner_ads select a.*;
    insert into public.admin_actions (admin_id, action, details)
    values (me, 'ad_create', jsonb_build_object('ad_id', a.id, 'title', a.title, 'city', a.city));
  else
    update public.partner_ads t set
      title = a.title, description = a.description, category = a.category, image_path = a.image_path,
      place_name = a.place_name, address = a.address, city = a.city, country = a.country,
      lat = a.lat, lng = a.lng, radius_km = a.radius_km, website = a.website, phone = a.phone,
      instagram = a.instagram, placements = a.placements, starts_at = a.starts_at, ends_at = a.ends_at,
      active = a.active, weight = a.weight, updated_by = a.updated_by, updated_at = a.updated_at
    where t.id = a.id;
    insert into public.admin_actions (admin_id, action, details)
    values (me, 'ad_update', jsonb_build_object('ad_id', a.id, 'title', a.title, 'city', a.city));
  end if;
  return a.id;
end;
$$;

create or replace function public.admin_set_ad_active(p_id uuid, p_active boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := public.require_admin();
  v_title text;
begin
  update public.partner_ads set active = coalesce(p_active, false), updated_by = me, updated_at = now()
  where id = p_id returning title into v_title;
  if not found then raise exception 'seeu:ad_not_found'; end if;
  insert into public.admin_actions (admin_id, action, details)
  values (me, case when p_active then 'ad_activate' else 'ad_deactivate' end,
          jsonb_build_object('ad_id', p_id, 'title', v_title));
end;
$$;

-- Deletes the ad and its counters. Returns its image path, for the website to
-- remove the file from the bucket.
create or replace function public.admin_delete_ad(p_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := public.require_admin();
  a public.partner_ads%rowtype;
begin
  delete from public.partner_ads where id = p_id returning * into a;
  if not found then raise exception 'seeu:ad_not_found'; end if;
  insert into public.admin_actions (admin_id, action, details)
  values (me, 'ad_delete', jsonb_build_object('ad_id', a.id, 'title', a.title, 'city', a.city));
  return a.image_path;
end;
$$;

-- One row per day (oldest first, days without data at 0). p_ad null: all ads.
create or replace function public.admin_ad_stats(p_ad uuid default null, p_days integer default 30)
returns table (day date, impressions integer, clicks integer, website integer, directions integer, rdv_created integer)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_days integer := least(greatest(coalesce(p_days, 30), 1), 366);
  v_today date := (now() at time zone 'Europe/Brussels')::date;
begin
  perform public.require_admin();
  return query
  select d::date,
         coalesce(sum(s.count) filter (where s.kind = 'impression'), 0)::int,
         coalesce(sum(s.count) filter (where s.kind = 'click'), 0)::int,
         coalesce(sum(s.count) filter (where s.kind = 'website'), 0)::int,
         coalesce(sum(s.count) filter (where s.kind = 'directions'), 0)::int,
         coalesce(sum(s.count) filter (where s.kind = 'rdv_created'), 0)::int
  from generate_series(v_today - (v_days - 1), v_today, interval '1 day') d
  left join public.ad_stats_daily s on s.day = d::date and (p_ad is null or s.ad_id = p_ad)
  group by d
  order by d;
end;
$$;

-- Keys: ads_enabled, partners_enabled, networks_enabled, feed_first,
-- feed_every (missing = unchanged). Returns the new settings.
create or replace function public.admin_update_ad_settings(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := public.require_admin();
  s public.ad_settings%rowtype;
begin
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'seeu:bad_answer'; end if;
  select * into s from public.ad_settings where id for update;
  if p ? 'ads_enabled' then s.ads_enabled := coalesce((p ->> 'ads_enabled')::boolean, s.ads_enabled); end if;
  if p ? 'partners_enabled' then s.partners_enabled := coalesce((p ->> 'partners_enabled')::boolean, s.partners_enabled); end if;
  if p ? 'networks_enabled' then s.networks_enabled := coalesce((p ->> 'networks_enabled')::boolean, s.networks_enabled); end if;
  if p ? 'feed_first' then s.feed_first := coalesce((p ->> 'feed_first')::integer, s.feed_first); end if;
  if p ? 'feed_every' then s.feed_every := coalesce((p ->> 'feed_every')::integer, s.feed_every); end if;
  update public.ad_settings set
    ads_enabled = s.ads_enabled, partners_enabled = s.partners_enabled, networks_enabled = s.networks_enabled,
    feed_first = s.feed_first, feed_every = s.feed_every, updated_by = me, updated_at = now()
  where id;
  insert into public.admin_actions (admin_id, action, details)
  values (me, 'ad_settings', p);
  return public.get_ad_settings();
end;
$$;

do $$
declare
  f text;
begin
  foreach f in array array[
    'admin_list_ads(text, text, text, text, integer, integer)',
    'admin_get_ad(uuid)',
    'admin_save_ad(jsonb)',
    'admin_set_ad_active(uuid, boolean)',
    'admin_delete_ad(uuid)',
    'admin_ad_stats(uuid, integer)',
    'admin_update_ad_settings(jsonb)'
  ] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end
$$;
