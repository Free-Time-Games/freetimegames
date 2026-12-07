-- Camp Kanga: anonymous usage analytics + admin dashboard
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- It also sets up the admin page's game controls (featured games and hidden games).
-- Safe to run again later (it updates things in place).
--
-- What it stores: a random browser ID, the game, the event name and a few numbers
-- (seconds played, score, level). No names, no typed chat, no IP addresses.
-- Anyone can ADD events with the public key; only the emails in ftg_admins can READ the stats.

-- 1. The events table -------------------------------------------------------
create table if not exists public.ftg_events (
  id      bigint generated always as identity primary key,
  at      timestamptz not null default now(),
  device  text not null check (char_length(device) <= 40),
  session text check (char_length(session) <= 40),
  event   text not null check (char_length(event) between 1 and 40),
  slug    text check (char_length(slug) <= 60),
  page    text check (char_length(page) <= 40),
  value   double precision,
  data    jsonb check (data is null or pg_column_size(data) < 4000)
);
create index if not exists ftg_events_at      on public.ftg_events (at);
create index if not exists ftg_events_slug_at on public.ftg_events (slug, at);
create index if not exists ftg_events_play    on public.ftg_events ((data ->> 'p')) where event in ('heartbeat', 'game_close');

alter table public.ftg_events enable row level security;
drop policy if exists "anyone can log events" on public.ftg_events;
create policy "anyone can log events" on public.ftg_events
  for insert to anon, authenticated
  with check (at between now() - interval '5 minutes' and now() + interval '5 minutes');
-- No select/update/delete policy: the public key can't read or change anything.
revoke select, update, delete on public.ftg_events from anon, authenticated;
grant insert on public.ftg_events to anon, authenticated;

-- 2. Who is allowed to see the dashboard -----------------------------------
create table if not exists public.ftg_admins (email text primary key);
alter table public.ftg_admins enable row level security;
revoke all on public.ftg_admins from anon, authenticated;
-- Add yourself (and the other teacher) after creating your logins in Authentication → Users:
-- insert into public.ftg_admins (email) values ('you@example.com'), ('them@example.com');

create or replace function public.ftg_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from ftg_admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- 3. Site overview ----------------------------------------------------------
create or replace function public.ftg_stats(p_days int default 30, p_tz text default 'Australia/Perth')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d int := greatest(1, least(coalesce(p_days, 30), 400));
  since timestamptz := now() - make_interval(days => d);
  prev  timestamptz := now() - make_interval(days => d * 2);
  out jsonb;
begin
  if not ftg_is_admin() then raise exception 'This account is not on the admin list' using errcode = '42501'; end if;

  with ev as (select * from ftg_events where at >= prev),
  dur as (select data ->> 'p' p, max(value) secs from ev where event in ('heartbeat', 'game_close') and data ? 'p' group by 1),
  plays as (
    select o.slug, o.device, o.session, o.at, (o.at >= since) cur, coalesce(dd.secs, 0) secs,
           (o.at at time zone p_tz) loc
    from ev o left join dur dd on dd.p = o.data ->> 'p'
    where o.event = 'game_open' and o.slug is not null),
  cur as (select * from ev where at >= since),
  cp as (select * from plays where cur),
  ses as (select distinct on (session) session, device, data from cur where event = 'session_start' order by session, at),
  per_game as (
    select slug,
      count(*) plays, count(distinct device) players, round(sum(secs) / 60.0) minutes,
      round(avg(secs)) avg_secs,
      percentile_cont(0.5) within group (order by secs) median_secs,
      count(*) filter (where secs < 30) quick, count(*) filter (where secs >= 600) long,
      max(at) last_played
    from cp group by slug),
  per_game_prev as (select slug, count(*) plays from plays where not cur group by slug),
  back as (select slug, count(*) players from (select slug, device from cp group by slug, device having count(distinct loc::date) > 1) x group by slug),
  ge as (
    select slug,
      count(*) filter (where event = 'round_start') rounds,
      count(*) filter (where event in ('round_end', 'run_end', 'level_win', 'level_lose', 'camp_end')) finishes,
      count(*) filter (where event = 'level_win') wins,
      count(*) filter (where event = 'level_lose') losses,
      count(*) filter (where event = 'mode' and data ->> 'mode' = 'solo') solo,
      count(*) filter (where event = 'mode' and data ->> 'mode' = 'host') hosted,
      count(*) filter (where event = 'mode' and data ->> 'mode' = 'join') joined,
      count(*) filter (where event = 'howto') howto,
      count(*) filter (where event = 'game_error') errors,
      count(*) filter (where event = 'tile_click') tile_clicks,
      count(*) filter (where event = 'restart') restarts
    from cur where slug is not null group by slug)
  select jsonb_build_object(
    'days', d, 'tz', p_tz, 'generated', now(),
    'totals', jsonb_build_object(
      'visitors',  (select count(distinct device) from cur),
      'sessions',  (select count(distinct session) from cur),
      'newVisitors', (select count(*) from ses where coalesce((data ->> 'returning')::boolean, false) = false),
      'pageViews', (select count(*) from cur where event = 'page_view'),
      'plays',     (select count(*) from cp),
      'players',   (select count(distinct device) from cp),
      'minutes',   (select round(coalesce(sum(secs), 0) / 60.0) from cp),
      'avgSecs',   (select round(coalesce(avg(secs), 0)) from cp),
      'medianSecs',(select coalesce(percentile_cont(0.5) within group (order by secs), 0) from cp),
      'quickQuits',(select count(*) from cp where secs < 30),
      'rounds',    (select count(*) from cur where event = 'round_start'),
      'online',    (select count(*) from cur where event = 'round_start' and (data ->> 'online')::boolean),
      'errors',    (select count(*) from cur where event = 'game_error')),
    'previous', jsonb_build_object(
      'visitors', (select count(distinct device) from ev where at < since),
      'plays',    (select count(*) from plays where not cur),
      'minutes',  (select round(coalesce(sum(secs), 0) / 60.0) from plays where not cur),
      'avgSecs',  (select round(coalesce(avg(secs), 0)) from plays where not cur)),
    'live', jsonb_build_object(
      'devices', (select count(distinct device) from ev where at > now() - interval '3 minutes'),
      'games', coalesce((select jsonb_agg(jsonb_build_object('slug', slug, 'n', n) order by n desc) from (
         select slug, count(distinct device) n from ev where at > now() - interval '3 minutes' and slug is not null group by slug) x), '[]'::jsonb)),
    'daily', (select jsonb_agg(jsonb_build_object('day', g.day::date, 'visitors', coalesce(v.n, 0), 'plays', coalesce(p.n, 0), 'minutes', coalesce(p.m, 0)) order by g.day)
       from generate_series(((now() - make_interval(days => d - 1)) at time zone p_tz)::date, (now() at time zone p_tz)::date, interval '1 day') g(day)
       left join (select (at at time zone p_tz)::date as day, count(distinct device) n from cur group by 1) v on v.day = g.day::date
       left join (select loc::date as day, count(*) n, round(sum(secs) / 60.0) m from cp group by 1) p on p.day = g.day::date),
    'games', coalesce((select jsonb_agg(jsonb_build_object(
        'slug', g.slug, 'plays', g.plays, 'prevPlays', coalesce(pp.plays, 0), 'players', g.players, 'minutes', g.minutes,
        'avgSecs', g.avg_secs, 'medianSecs', round(g.median_secs::numeric), 'quick', g.quick, 'long', g.long,
        'returning', coalesce(b.players, 0), 'lastPlayed', g.last_played,
        'rounds', coalesce(e.rounds, 0), 'finishes', coalesce(e.finishes, 0), 'wins', coalesce(e.wins, 0), 'losses', coalesce(e.losses, 0),
        'solo', coalesce(e.solo, 0), 'hosted', coalesce(e.hosted, 0), 'joined', coalesce(e.joined, 0), 'howto', coalesce(e.howto, 0),
        'errors', coalesce(e.errors, 0), 'tileClicks', coalesce(e.tile_clicks, 0), 'restarts', coalesce(e.restarts, 0)) order by g.minutes desc, g.plays desc)
      from per_game g left join per_game_prev pp using (slug) left join back b using (slug) left join ge e using (slug)), '[]'::jsonb),
    'unplayed', coalesce((select jsonb_agg(slug) from (select distinct slug from cur where slug is not null except select slug from per_game) x), '[]'::jsonb),
    'heat', coalesce((select jsonb_agg(jsonb_build_object('dow', dow, 'hour', hr, 'n', n)) from (
       select extract(isodow from loc)::int dow, extract(hour from loc)::int hr, count(*) n from cp group by 1, 2) x), '[]'::jsonb),
    'lengths', (select jsonb_agg(jsonb_build_object('bucket', b, 'n', n) order by o) from (
       select o, b, (select count(*) from cp where secs >= lo and secs < hi) n
       from (values (1, 'Under 30s', 0, 30), (2, '30s–2m', 30, 120), (3, '2–5m', 120, 300), (4, '5–10m', 300, 600), (5, '10–20m', 600, 1200), (6, '20m+', 1200, 1e9)) v(o, b, lo, hi)) x),
    'devices', jsonb_build_object(
      'type',    coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select coalesce(data ->> 'type', 'Unknown') k, count(*) n from ses group by 1) x), '[]'::jsonb),
      'os',      coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select coalesce(data ->> 'os', 'Unknown') k, count(*) n from ses group by 1) x), '[]'::jsonb),
      'browser', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select coalesce(data ->> 'browser', 'Unknown') k, count(*) n from ses group by 1) x), '[]'::jsonb),
      'screen',  coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select data ->> 'screen' k, count(*) n from ses where data ? 'screen' group by 1 order by 2 desc limit 10) x), '[]'::jsonb)),
    'pages',    coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select page k, count(*) n from cur where event = 'page_view' group by 1) x), '[]'::jsonb),
    'referrers',coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select data ->> 'ref' k, count(*) n from cur where event = 'page_view' and data ->> 'ref' is not null group by 1 order by 2 desc limit 12) x), '[]'::jsonb),
    'rows',     coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select coalesce(data ->> 'from', 'page') k, count(*) n from cur where event = 'tile_click' group by 1 order by 2 desc limit 15) x), '[]'::jsonb),
    'genres',   coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select data ->> 'genre' k, count(*) n from cur where event = 'genre_click' group by 1) x), '[]'::jsonb),
    'subjects', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select data ->> 'subject' k, count(*) n from cur where event = 'subject_click' group by 1) x), '[]'::jsonb),
    'outbound', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (select data ->> 'host' k, count(*) n from cur where event = 'outbound' group by 1 order by 2 desc limit 10) x), '[]'::jsonb),
    'errors',   coalesce((select jsonb_agg(jsonb_build_object('slug', slug, 'msg', msg, 'where', wh, 'n', n, 'devices', dv, 'last', last) order by n desc) from (
       select slug, data ->> 'msg' msg, data ->> 'where' wh, count(*) n, count(distinct device) dv, max(at) last
       from cur where event = 'game_error' group by 1, 2, 3 order by 4 desc limit 40) x), '[]'::jsonb)
  ) into out;
  return out;
end $$;

-- 4. One game in detail -----------------------------------------------------
create or replace function public.ftg_game(p_slug text, p_days int default 30, p_tz text default 'Australia/Perth')
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  d int := greatest(1, least(coalesce(p_days, 30), 400));
  since timestamptz := now() - make_interval(days => d);
  out jsonb;
begin
  if not ftg_is_admin() then raise exception 'This account is not on the admin list' using errcode = '42501'; end if;

  with cur as (select * from ftg_events where at >= since and slug = p_slug),
  dur as (select data ->> 'p' p, max(value) secs from cur where event in ('heartbeat', 'game_close') and data ? 'p' group by 1),
  shut as (select data ->> 'p' p, (data ->> 'inputs')::int inputs, (data ->> 'visible')::int vis from cur where event = 'game_close'),
  cp as (
    select o.device, o.session, o.at, coalesce(dd.secs, 0) secs, (o.at at time zone p_tz) loc, s.inputs, s.vis,
           coalesce((o.data ->> 'compact')::boolean, false) compact
    from cur o left join dur dd on dd.p = o.data ->> 'p' left join shut s on s.p = o.data ->> 'p'
    where o.event = 'game_open'),
  ses as (select distinct on (session) session, data from ftg_events
          where at >= since - interval '1 day' and event = 'session_start' and session in (select session from cp) order by session, at)
  select jsonb_build_object(
    'slug', p_slug, 'days', d,
    'totals', jsonb_build_object(
      'plays', (select count(*) from cp), 'players', (select count(distinct device) from cp),
      'minutes', (select round(coalesce(sum(secs), 0) / 60.0) from cp),
      'avgSecs', (select round(coalesce(avg(secs), 0)) from cp),
      'medianSecs', (select coalesce(percentile_cont(0.5) within group (order by secs), 0) from cp),
      'quick', (select count(*) from cp where secs < 30),
      'noInput', (select count(*) from cp where inputs = 0),
      'returning', (select count(*) from (select device from cp group by device having count(distinct loc::date) > 1) x),
      'avgPlaysPerPlayer', (select round(count(*)::numeric / nullif(count(distinct device), 0), 1) from cp),
      'compactShare', (select round(100.0 * count(*) filter (where compact) / nullif(count(*), 0)) from cp),
      'errors', (select count(*) from cur where event = 'game_error'),
      'howto', (select count(*) from cur where event = 'howto'),
      'restarts', (select count(*) from cur where event = 'restart'),
      'fullscreen', (select count(*) from cur where event = 'fullscreen')),
    'daily', (select jsonb_agg(jsonb_build_object('day', g.day::date, 'plays', coalesce(p.n, 0), 'players', coalesce(p.pl, 0), 'minutes', coalesce(p.m, 0)) order by g.day)
       from generate_series(((now() - make_interval(days => d - 1)) at time zone p_tz)::date, (now() at time zone p_tz)::date, interval '1 day') g(day)
       left join (select loc::date as day, count(*) n, count(distinct device) pl, round(sum(secs) / 60.0) m from cp group by 1) p on p.day = g.day::date),
    'lengths', (select jsonb_agg(jsonb_build_object('bucket', b, 'n', n) order by o) from (
       select o, b, (select count(*) from cp where secs >= lo and secs < hi) n
       from (values (1, 'Under 30s', 0, 30), (2, '30s–2m', 30, 120), (3, '2–5m', 120, 300), (4, '5–10m', 300, 600), (5, '10–20m', 600, 1200), (6, '20m+', 1200, 1e9)) v(o, b, lo, hi)) x),
    'heat', coalesce((select jsonb_agg(jsonb_build_object('dow', dow, 'hour', hr, 'n', n)) from (
       select extract(isodow from loc)::int dow, extract(hour from loc)::int hr, count(*) n from cp group by 1, 2) x), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n, 'avgSecs', a) order by n desc) from (
       select coalesce(s.data ->> 'type', 'Unknown') k, count(*) n, round(avg(cp.secs)) a from cp left join ses s using (session) group by 1) x), '[]'::jsonb),
    'modes', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (
       select data ->> 'mode' k, count(*) n from cur where event = 'mode' group by 1) x), '[]'::jsonb),
    'rounds', jsonb_build_object(
       'started', (select count(*) from cur where event = 'round_start'),
       'online',  (select count(*) from cur where event = 'round_start' and (data ->> 'online')::boolean),
       'finished',(select count(*) from cur where event = 'round_end'),
       'avgSecs', (select round(avg((data ->> 'secs')::numeric)) from cur where event = 'round_end'),
       'players', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by k) from (
          select (data ->> 'players')::int k, count(*) n from cur where event = 'round_start' and data ? 'players' group by 1) x), '[]'::jsonb),
       'net', coalesce((select jsonb_agg(jsonb_build_object('k', k, 'n', n) order by n desc) from (
          select data ->> 'net' k, count(*) n from cur where event = 'round_start' and (data ->> 'online')::boolean group by 1) x), '[]'::jsonb)),
    'settings', coalesce((select jsonb_agg(jsonb_build_object('key', key, 'value', val, 'n', n) order by key, n desc) from (
       select o.key, o.value #>> '{}' val, count(*) n
       from cur, jsonb_each(cur.data -> 'opts') o
       where cur.event = 'round_start' and jsonb_typeof(cur.data -> 'opts') = 'object' and jsonb_typeof(o.value) in ('string', 'number', 'boolean')
       group by 1, 2) x), '[]'::jsonb),
    'outcomes', coalesce((select jsonb_agg(jsonb_build_object('event', event, 'label', label, 'n', n, 'avg', a, 'p50', p50, 'p90', p90, 'max', mx, 'players', pl) order by event, n desc) from (
       select event, coalesce(data ->> 'label', '') label, count(*) n, round(avg(value)::numeric, 1) a,
              round((percentile_cont(0.5) within group (order by value))::numeric, 1) p50,
              round((percentile_cont(0.9) within group (order by value))::numeric, 1) p90,
              max(value) mx, count(distinct device) pl
       from cur where event not in ('game_open', 'heartbeat', 'game_close', 'mode', 'howto', 'round_start', 'game_error', 'tile_click', 'restart', 'fullscreen', 'outbound')
       group by 1, 2 order by 3 desc limit 80) x), '[]'::jsonb),
    'levels', coalesce((select jsonb_agg(jsonb_build_object('label', label, 'wins', w, 'losses', l, 'players', pl)) from (
       select data ->> 'label' label, count(*) filter (where event = 'level_win') w, count(*) filter (where event = 'level_lose') l, count(distinct device) pl
       from cur where event in ('level_win', 'level_lose') and data ? 'label' group by 1 limit 200) x), '[]'::jsonb),
    'errors', coalesce((select jsonb_agg(jsonb_build_object('msg', msg, 'where', wh, 'n', n, 'devices', dv, 'last', last) order by n desc) from (
       select data ->> 'msg' msg, data ->> 'where' wh, count(*) n, count(distinct device) dv, max(at) last
       from cur where event = 'game_error' group by 1, 2 order by 3 desc limit 30) x), '[]'::jsonb)
  ) into out;
  return out;
end $$;

revoke all on function public.ftg_stats(int, text) from public, anon;
revoke all on function public.ftg_game(text, int, text) from public, anon;
revoke all on function public.ftg_is_admin() from public, anon;
grant execute on function public.ftg_stats(int, text) to authenticated;
grant execute on function public.ftg_game(text, int, text) to authenticated;
grant execute on function public.ftg_is_admin() to authenticated;

-- 5. Site settings: featured games and hidden games ------------------------
-- Everyone can read these (the home page needs them); only admins can change them, through ftg_save_settings().
create table if not exists public.ftg_settings (
  key        text primary key check (key ~ '^[a-z_]{1,30}$'),
  value      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.ftg_settings enable row level security;
drop policy if exists "anyone can read site settings" on public.ftg_settings;
create policy "anyone can read site settings" on public.ftg_settings for select to anon, authenticated using (true);
revoke insert, update, delete on public.ftg_settings from anon, authenticated;
grant select on public.ftg_settings to anon, authenticated;

create or replace function public.ftg_save_settings(p_key text, p_value jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not ftg_is_admin() then raise exception 'This account is not on the admin list' using errcode = '42501'; end if;
  if p_value is null or jsonb_typeof(p_value) <> 'object' or pg_column_size(p_value) > 20000 then raise exception 'Those settings are not valid'; end if;
  insert into ftg_settings (key, value, updated_at) values (p_key, p_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  return p_value;
end $$;
revoke all on function public.ftg_save_settings(text, jsonb) from public, anon;
grant execute on function public.ftg_save_settings(text, jsonb) to authenticated;

-- 6. Optional tidy-up -------------------------------------------------------
-- Events older than 13 months aren't shown on the dashboard. To clear them out now and then, run:
-- delete from public.ftg_events where at < now() - interval '13 months';
