-- Camp Kanga Classroom: database setup
-- Runs in its own Supabase project ("Camp Kanga Classroom", Sydney), NOT the public site's project.
-- Safe to run again: it updates the functions in place and never deletes data.
--
-- How access works
--   Nobody can read or write a table directly. Every action goes through a function below.
--   t_...  teacher actions: need a staff login AND an email in the staff table.
--   s_...  student actions: no login. A live session code opens the name list; picking a name gives that
--          device a private token, and the token stops working when the teacher ends the session.
--
-- To let a teacher in: create their login in Authentication > Users, then run
--   insert into public.staff (email, name) values ('their.email@school', 'Their Name');
-- Add new_password = true to that line to have them choose their own password the first time they sign in.

-- ---------- tables ----------
create table if not exists public.staff (
  email text primary key check (email = lower(email)),
  name  text not null default ''
);
alter table public.staff add column if not exists new_password boolean not null default false; -- a login made for them: they choose their own password when they first sign in
alter table public.staff add column if not exists all_classes boolean not null default false; -- specialists: My classes starts with every shared class showing
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users (id),
  name text not null check (char_length(name) between 1 and 60),
  year int not null check (year between 0 and 6),  -- 0 is Pre-primary
  shared boolean not null default false,
  last_settings jsonb,
  created_at timestamptz not null default now()
);
alter table public.classes add column if not exists years int[]; -- every year level in the class, lowest first. year is the lowest of them. Empty means just year
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  year int check (year between 0 and 6),          -- their year level in a class with more than one, or a different year they work at
  levels jsonb not null default '{}',              -- where the adaptive questions are up to, per subject
  plan jsonb not null default '{}',                -- what's different about this student in one subject: {"maths": {"year": 2, "focus": ["Addition"]}}
  created_at timestamptz not null default now()
);
alter table public.students add column if not exists plan jsonb not null default '{}';
create index if not exists students_class on public.students (class_id);
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  teacher uuid not null references auth.users (id),
  code text not null,
  settings jsonb not null,
  v int not null default 1,                        -- goes up whenever settings change, so devices know to update
  paused boolean not null default false,
  started_at timestamptz not null default now(),
  ends_at timestamptz,
  ended_at timestamptz
);
alter table public.sessions add column if not exists class_ids uuid[]; -- every class in a combined session, such as two classes at an event. class_id is the first of them. Empty means just class_id
create unique index if not exists sessions_code on public.sessions (code) where ended_at is null;
create index if not exists sessions_class on public.sessions (class_id, started_at);
create table if not exists public.players (
  session_id uuid not null references public.sessions (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  paused boolean not null default false,
  kicked boolean not null default false,
  away boolean not null default false,             -- the student has switched to another tab or window
  game text,
  secs int not null default 0,                     -- seconds spent playing
  joined_at timestamptz not null default now(),
  seen_at timestamptz not null default now(),
  device text,                                     -- which device has this name: it stays locked to that device for the session
  free boolean not null default false,             -- they left, or the teacher unlocked the name, so any device can take it
  primary key (session_id, student_id)
);
alter table public.players add column if not exists device text;
alter table public.players add column if not exists free boolean not null default false;
create index if not exists players_student on public.players (student_id);
create table if not exists public.answers (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.sessions (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  class_id uuid not null references public.classes (id) on delete cascade,
  cid text not null,                               -- made by the device, so a re-sent answer is never counted twice
  at timestamptz not null default now(),
  game text, subject text not null, skill text not null,
  level int not null check (level between -1 and 12), -- two for each year level: -1 and 0 are Pre-primary, 1 and 2 are Year 1
  q text not null, opts jsonb not null, a text not null, picked text, ok boolean not null, ms int,
  unique (session_id, student_id, cid)
);
-- Pre-primary (year 0, levels -1 and 0) came later, so widen the limits on tables made before it
alter table public.classes  drop constraint if exists classes_year_check,   add constraint classes_year_check   check (year between 0 and 6);
alter table public.students drop constraint if exists students_year_check,  add constraint students_year_check  check (year between 0 and 6);
alter table public.answers  drop constraint if exists answers_level_check,  add constraint answers_level_check  check (level between -1 and 12);
create index if not exists answers_class on public.answers (class_id, at);
create index if not exists answers_student on public.answers (student_id, at);
-- each student's progress in the games (coins, levels, best scores), so it follows them to any device. k and v are what a game would keep in the browser.
create table if not exists public.saves (
  student_id uuid not null references public.students (id) on delete cascade,
  k text not null check (char_length(k) between 1 and 120),
  v text not null check (char_length(v) <= 400000),
  at timestamptz not null default now(),
  primary key (student_id, k)
);
-- a teacher's own session templates, such as "Maths session"
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  settings jsonb not null,
  created_at timestamptz not null default now()
);
create unique index if not exists templates_name on public.templates (owner, lower(name));
create table if not exists public.code_misses (ip text not null, at timestamptz not null default now());
create index if not exists code_misses_ip on public.code_misses (ip, at);

alter table public.staff       enable row level security;
alter table public.classes     enable row level security;
alter table public.students    enable row level security;
alter table public.sessions    enable row level security;
alter table public.players     enable row level security;
alter table public.answers     enable row level security;
alter table public.code_misses enable row level security;
alter table public.saves       enable row level security;
alter table public.templates   enable row level security;
revoke all on public.staff, public.classes, public.students, public.sessions, public.players, public.answers, public.code_misses, public.saves, public.templates from anon, authenticated;

-- ---------- helpers (not callable from a browser) ----------
create schema if not exists private;

create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
create or replace function private.need_staff() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_staff() then raise exception 'This login is not on the staff list yet' using errcode = '42501'; end if;
  if (select new_password from public.staff where email = lower(coalesce(auth.jwt() ->> 'email', ''))) then raise exception 'Choose your own password first. Sign out and sign in again.' using errcode = '42501'; end if;
end $$;
-- A class can be opened by the teacher who made it, or by any staff member once it's shared
create or replace function private.need_class(p uuid) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need_staff();
  if not exists (select 1 from public.classes where id = p and (owner = auth.uid() or shared)) then
    raise exception 'That class was not found' using errcode = '42501'; end if;
end $$;
-- The classes in a session: usually one, more in a combined session
create or replace function private.ids(s public.sessions) returns uuid[]
language sql immutable set search_path = '' as $$ select coalesce(s.class_ids, array[s.class_id]); $$;
-- "Bobtails, Karaks and Numbats"
create or replace function private.names(p uuid[]) returns text
language sql stable security definer set search_path = '' as $$
  select case when cardinality(n) > 1 then array_to_string(n[1:cardinality(n) - 1], ', ') || ' and ' || n[cardinality(n)] else n[1] end
  from (select array_agg(name order by lower(name)) n from public.classes where id = any(p)) t;
$$;
-- A combined session can be run by whoever started it, or by staff who can open every class in it
create or replace function private.need_session(p uuid) returns public.sessions
language plpgsql stable security definer set search_path = '' as $$
declare s public.sessions; k uuid;
begin
  select * into s from public.sessions where id = p;
  if s.id is null then raise exception 'That session was not found' using errcode = '42501'; end if;
  perform private.need_staff();
  if s.class_ids is not null and s.teacher = auth.uid() then return s; end if;
  foreach k in array private.ids(s) loop perform private.need_class(k); end loop;
  return s;
end $$;
-- Live = not ended, not out of time, and not left running overnight
create or replace function private.live(s public.sessions) returns boolean
language sql stable set search_path = '' as $$
  select s.ended_at is null and (s.ends_at is null or s.ends_at > now()) and s.started_at > now() - interval '10 hours';
$$;

-- ---------- teacher: classes and students ----------
create or replace function public.t_me() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('staff', private.is_staff(),
    'name', (select name from public.staff where email = lower(coalesce(auth.jwt() ->> 'email', ''))),
    'new_password', coalesce((select new_password from public.staff where email = lower(coalesce(auth.jwt() ->> 'email', ''))), false),
    'all_classes', coalesce((select all_classes from public.staff where email = lower(coalesce(auth.jwt() ->> 'email', ''))), false));
$$;
-- called once the teacher has chosen their own password
create or replace function public.t_password_done() returns boolean
language sql security definer set search_path = '' as $$
  update public.staff set new_password = false where email = lower(coalesce(auth.jwt() ->> 'email', '')) returning true;
$$;

create or replace function public.t_classes() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need_staff();
  return coalesce((select jsonb_agg(x order by x ->> 'name') from (
    select jsonb_build_object('id', c.id, 'name', c.name, 'year', c.year, 'years', coalesce(c.years, array[c.year]), 'shared', c.shared, 'mine', c.owner = auth.uid(),
      'teacher', (select st.name from auth.users u join public.staff st on st.email = lower(u.email) where u.id = c.owner),
      'students', (select count(*) from public.students s where s.class_id = c.id),
      'last', (select max(started_at) from public.sessions s where s.class_id = c.id or c.id = any(s.class_ids)),
      'live', l.id, 'open', coalesce(l.open, true), 'with', case when l.open then private.names(array_remove(l.class_ids, c.id)) end) x
    from public.classes c
    left join lateral (select s.id, s.class_ids, s.class_ids is null or s.teacher = auth.uid()
          or not exists (select 1 from public.classes k where k.id = any(s.class_ids) and k.owner <> auth.uid() and not k.shared) as open
        from public.sessions s where (s.class_id = c.id or c.id = any(s.class_ids)) and private.live(s) order by s.started_at desc limit 1) l on true
    where c.owner = auth.uid() or c.shared) t), '[]'::jsonb);
end $$;

create or replace function public.t_class(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need_class(p_id);
  return (select jsonb_build_object('id', c.id, 'name', c.name, 'year', c.year, 'years', coalesce(c.years, array[c.year]), 'shared', c.shared, 'mine', c.owner = auth.uid(), 'last_settings', c.last_settings,
    'students', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'year', s.year, 'plan', s.plan) order by lower(s.name)) from public.students s where s.class_id = c.id), '[]'::jsonb))
    from public.classes c where c.id = p_id);
end $$;

-- p_years: every year level in the class, such as {3,4}. Without it, the class has just p_year
drop function if exists public.t_class_save(uuid, text, int, boolean);
create or replace function public.t_class_save(p_id uuid, p_name text, p_year int, p_shared boolean, p_years int[] default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare r uuid; c public.classes; was int[]; ys int[];
begin
  perform private.need_staff();
  select array_agg(distinct y order by y) into ys from unnest(coalesce(p_years, array[p_year])) y where y between 0 and 6;
  if ys is null then raise exception 'Choose a year level for the class'; end if;
  if p_id is null then
    insert into public.classes (owner, name, year, years, shared) values (auth.uid(), trim(p_name), ys[1], ys, p_shared) returning id into r;
    return r;
  end if;
  select * into c from public.classes where id = p_id and owner = auth.uid();
  if c.id is null then raise exception 'Only the teacher who made this class can change it' using errcode = '42501'; end if;
  was := coalesce(c.years, array[c.year]);
  if p_years is null and p_year = c.year then ys := was; end if;
  update public.classes set name = trim(p_name), year = ys[1], years = ys, shared = p_shared where id = p_id;
  -- a class that gains a second year keeps everyone in the year they were in, until the teacher moves them
  if cardinality(was) = 1 and cardinality(ys) > 1 then update public.students set year = c.year where class_id = p_id and year is null and c.year = any(ys);
  elsif cardinality(was) > 1 and cardinality(ys) = 1 then update public.students set year = null where class_id = p_id and year = ys[1]; end if;
  return p_id;
end $$;

create or replace function public.t_class_delete(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_staff();
  -- combined sessions stay, with the other classes' results
  update public.sessions set class_ids = array_remove(class_ids, p_id), class_id = (array_remove(class_ids, p_id))[1] where p_id = any(class_ids) and cardinality(class_ids) > 1;
  delete from public.classes where id = p_id and owner = auth.uid();
  if not found then raise exception 'Only the teacher who made this class can delete it' using errcode = '42501'; end if;
end $$;

drop function if exists public.t_students_add(uuid, text[]);
create or replace function public.t_students_add(p_class uuid, p_names text[], p_year int default null) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_class(p_class);
  if (select count(*) from public.students where class_id = p_class) + coalesce(array_length(p_names, 1), 0) > 60 then
    raise exception 'A class can have up to 60 students'; end if;
  insert into public.students (class_id, name, year)
    select distinct on (lower(left(trim(n), 40))) p_class, left(trim(n), 40), p_year from unnest(p_names) n
    where trim(n) <> '' and not exists (select 1 from public.students s where s.class_id = p_class and lower(s.name) = lower(left(trim(n), 40)));
end $$;

-- A new year level starts the student's adaptive level again: in every subject, or just the one whose year changed in their plan
drop function if exists public.t_student_save(uuid, text, int);
create or replace function public.t_student_save(p_id uuid, p_name text, p_year int, p_plan jsonb default null) returns void
language plpgsql security definer set search_path = '' as $$
declare st public.students; np jsonb;
begin
  select * into st from public.students where id = p_id;
  perform private.need_class(st.class_id);
  np := coalesce(p_plan, st.plan);
  if jsonb_typeof(np) <> 'object' or pg_column_size(np) > 8000 then raise exception 'That plan is too big'; end if;
  if exists (select 1 from public.students where class_id = st.class_id and id <> p_id and lower(name) = lower(trim(p_name))) then
    raise exception 'Another student in this class already has that name'; end if;
  update public.students set name = trim(p_name), year = p_year, plan = np,
    levels = case when year is distinct from p_year then '{}'::jsonb
      else levels - array(select k from jsonb_object_keys(levels) k where plan -> k ->> 'year' is distinct from np -> k ->> 'year') end where id = p_id;
  if st.year is distinct from p_year or st.plan is distinct from np then
    update public.sessions s set v = v + 1 where st.class_id = any(private.ids(s)) and s.ended_at is null; end if;
end $$;

-- Deletes the student and every answer they've given
create or replace function public.t_student_delete(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_class((select class_id from public.students where id = p_id));
  delete from public.students where id = p_id;
end $$;

-- ---------- teacher: session templates (each teacher only ever sees their own) ----------
create or replace function public.t_templates() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need_staff();
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name', name, 'settings', settings) order by lower(name)) from public.templates where owner = auth.uid()), '[]'::jsonb);
end $$;

-- Saving with a name they already use replaces that template
create or replace function public.t_template_save(p_name text, p_settings jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_staff();
  if jsonb_typeof(p_settings) is distinct from 'object' or pg_column_size(p_settings) > 8000 then raise exception 'Those settings are too big'; end if;
  if (select count(*) from public.templates where owner = auth.uid() and lower(name) <> lower(trim(p_name))) >= 30 then
    raise exception 'You can keep up to 30 templates. Delete one first.'; end if;
  insert into public.templates (owner, name, settings) values (auth.uid(), trim(p_name), p_settings)
    on conflict (owner, lower(name)) do update set name = excluded.name, settings = excluded.settings;
end $$;

create or replace function public.t_template_delete(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_staff();
  delete from public.templates where id = p_id and owner = auth.uid();
end $$;

-- ---------- teacher: running a session ----------
-- p_classes: every class in a combined session. Without it, the session is just for p_class
drop function if exists public.t_start(uuid, jsonb, int);
create or replace function public.t_start(p_class uuid, p_settings jsonb, p_mins int, p_classes uuid[] default null) returns uuid
language plpgsql security definer set search_path = '' as $$
declare r uuid; c text; k uuid; old public.sessions;
  ids uuid[] := array(select distinct x from unnest(array_append(p_classes, p_class)) x where x is not null order by x); -- in order, so two teachers starting at once can't block each other
begin
  if cardinality(ids) = 0 or cardinality(ids) > 20 then raise exception 'Choose up to 20 classes'; end if;
  foreach k in array ids loop perform private.need_class(k); end loop;
  if pg_column_size(p_settings) > 8000 then raise exception 'Those settings are too big'; end if;
  foreach k in array ids loop perform pg_advisory_xact_lock(hashtext(k::text)); end loop;
  -- free the codes of sessions that ran out of time
  update public.sessions s set ended_at = coalesce(least(s.ends_at, now()), s.started_at + interval '10 hours') where s.ended_at is null and not private.live(s);
  select * into old from public.sessions s where private.ids(s) && ids and s.ended_at is null limit 1;
  if old.id is not null then
    if cardinality(ids) = 1 or (private.ids(old) @> ids and private.ids(old) <@ ids) then return old.id; end if;
    raise exception 'A session is already running for %. End it first.', private.names(array(select x from unnest(ids) x where x = any(private.ids(old))));
  end if;
  -- a combined session is a one-off, so it doesn't replace what each class did last time
  if cardinality(ids) = 1 then update public.classes set last_settings = p_settings || jsonb_build_object('mins', p_mins) where id = p_class; end if;
  for i in 1..20 loop
    c := (100000 + floor(random() * 900000))::int::text;
    begin
      insert into public.sessions (class_id, class_ids, teacher, code, settings, ends_at)
        values (p_class, case when cardinality(ids) > 1 then ids end, auth.uid(), c, p_settings, case when p_mins > 0 then now() + make_interval(mins => p_mins) end) returning id into r;
      return r;
    exception when unique_violation then null;
    end;
  end loop;
  raise exception 'Could not make a code. Please try again.';
end $$;

-- p can hold: paused (true/false), settings ({...}), add_mins (number, or 0 for no limit), end (true)
create or replace function public.t_session_set(p_id uuid, p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare s public.sessions;
begin
  s := private.need_session(p_id);
  if s.ended_at is not null then raise exception 'That session has ended'; end if;
  if p ? 'end' then update public.sessions set ended_at = least(now(), coalesce(ends_at, now())) where id = p_id; return; end if;
  if p ? 'paused' then update public.sessions set paused = (p ->> 'paused')::boolean where id = p_id; end if;
  if p ? 'settings' then
    if pg_column_size(p -> 'settings') > 8000 then raise exception 'Those settings are too big'; end if;
    update public.sessions set settings = p -> 'settings', v = v + 1 where id = p_id; end if;
  if p ? 'add_mins' then update public.sessions set ends_at = case when (p ->> 'add_mins')::int = 0 then null
    else greatest(coalesce(ends_at, now()), now()) + make_interval(mins => (p ->> 'add_mins')::int) end where id = p_id; end if;
end $$;

create or replace function public.t_player_set(p_session uuid, p_student uuid, p_action text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_session(p_session);
  update public.players set
    paused = case p_action when 'pause' then true when 'resume' then false else paused end,
    kicked = case p_action when 'remove' then true when 'allow' then false else kicked end,
    free   = case when p_action in ('allow', 'unlock') then true when p_action = 'remove' then false else free end,
    token  = case when p_action in ('remove', 'allow', 'unlock') then gen_random_uuid() else token end,
    seen_at = case when p_action = 'allow' then now() - interval '1 hour' else seen_at end
  where session_id = p_session and student_id = p_student;
end $$;

create or replace function public.t_live(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.sessions;
begin
  s := private.need_session(p_id);
  return jsonb_build_object(
    'id', s.id, 'class_id', s.class_id, 'code', s.code, 'settings', s.settings, 'paused', s.paused, 'live', private.live(s),
    'started', s.started_at, 'left', case when s.ends_at is null then null else greatest(0, extract(epoch from s.ends_at - now())::int) end,
    'class', private.names(private.ids(s)), 'year', (select min(year) from public.classes where id = any(private.ids(s))),
    'years', (select jsonb_agg(distinct y) from public.classes k, unnest(coalesce(k.years, array[k.year])) y where k.id = any(private.ids(s))),
    'classes', (select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'years', coalesce(k.years, array[k.year])) order by lower(k.name), k.id) from public.classes k where k.id = any(private.ids(s))),
    'students', coalesce((select jsonb_agg(jsonb_build_object(
        'id', st.id, 'name', st.name, 'class_id', st.class_id, 'year', st.year, 'plan', st.plan, 'joined', p.joined_at is not null,
        'ago', extract(epoch from now() - p.seen_at)::int, 'game', p.game, 'paused', coalesce(p.paused, false), 'kicked', coalesce(p.kicked, false), 'free', coalesce(p.free, false), 'away', coalesce(p.away, false), 'secs', coalesce(p.secs, 0),
        'n', coalesce(a.n, 0), 'ok', coalesce(a.ok, 0), 'lv', coalesce(a.lv, '{}'::jsonb),
        'recent', coalesce(r.recent, '[]'::jsonb)) order by lower(st.name))
      from public.students st
      left join public.players p on p.session_id = s.id and p.student_id = st.id
      left join lateral (select count(*) n, count(*) filter (where x.ok) ok,
          (select jsonb_object_agg(d.subject, d.level) from (select distinct on (subject) subject, level from public.answers where session_id = s.id and student_id = st.id order by subject, id desc) d) lv
        from public.answers x where x.session_id = s.id and x.student_id = st.id) a on true
      left join lateral (select jsonb_agg(to_jsonb(y) - 'id' order by y.id desc) recent from (
          select id, at, game, subject, skill, level, q, a, picked, ok, ms from public.answers where session_id = s.id and student_id = st.id order by id desc limit 8) y) r on true
      where st.class_id = any(private.ids(s))), '[]'::jsonb));
end $$;

-- one student in a live session: what they've answered so far, skill by skill (for the overview beside the live list)
create or replace function public.t_live_student(p_session uuid, p_student uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare s public.sessions;
begin
  s := private.need_session(p_session);
  if not exists (select 1 from public.students where id = p_student and class_id = any(private.ids(s))) then raise exception 'That student is not in this session'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('subject', subject, 'skill', skill, 'n', n, 'ok', ok, 'ms', ms) order by n desc) from (
    select subject, skill, count(*) n, count(*) filter (where ok) ok, avg(ms)::int ms from public.answers
    where session_id = s.id and student_id = p_student group by subject, skill) x), '[]'::jsonb);
end $$;

-- ---------- teacher: reports ----------
create or replace function public.t_report(p_class uuid, p_from timestamptz, p_to timestamptz, p_session uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need_class(p_class);
  return (with
    ses as (select * from public.sessions where (class_id = p_class or p_class = any(class_ids)) and started_at >= p_from and started_at < p_to and (p_session is null or id = p_session)),
    an as (select a.* from public.answers a join ses on ses.id = a.session_id where a.class_id = p_class) -- from a combined session, only this class's students
  select jsonb_build_object(
    'by', coalesce((select jsonb_agg(t) from (select student_id student, subject, skill, count(*) n, count(*) filter (where ok) ok,
        round(avg(least(ms, 60000))) ms, round(avg(level), 2) lv, count(*) filter (where not ok and ms < 1500) rush
        from an group by 1, 2, 3) t), '[]'::jsonb),
    'trend', coalesce((select jsonb_agg(t) from (select session_id session, student_id student, subject, count(*) n, count(*) filter (where ok) ok, round(avg(level), 2) lv
        from an group by 1, 2, 3) t), '[]'::jsonb),
    'time', coalesce((select jsonb_agg(jsonb_build_object('session', p.session_id, 'student', p.student_id, 'secs', p.secs)) from public.players p join ses on ses.id = p.session_id join public.students k on k.id = p.student_id and k.class_id = p_class), '[]'::jsonb),
    'sessions', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'at', s.started_at, 'settings', s.settings,
        'mins', round(extract(epoch from coalesce(s.ended_at, least(coalesce(s.ends_at, now()), now())) - s.started_at) / 60),
        'teacher', coalesce((select st.name from auth.users u join public.staff st on st.email = lower(u.email) where u.id = s.teacher), '')) order by s.started_at desc) from ses s), '[]'::jsonb)));
end $$;

create or replace function public.t_answers(p_class uuid, p_student uuid, p_session uuid, p_from timestamptz, p_to timestamptz, p_wrong boolean, p_offset int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need_class(p_class);
  return coalesce((select jsonb_agg(to_jsonb(t) order by t.id desc) from (
    select a.id, a.at, a.game, a.subject, a.skill, a.level, a.q, a.opts, a.a, a.picked, a.ok, a.ms, a.student_id student
    from public.answers a where a.class_id = p_class and a.at >= p_from and a.at < p_to
      and (p_student is null or a.student_id = p_student) and (p_session is null or a.session_id = p_session) and (not coalesce(p_wrong, false) or not a.ok)
    order by a.id desc offset greatest(0, p_offset) limit 50) t), '[]'::jsonb);
end $$;

-- ---------- students ----------
create or replace function private.ip() returns text
language sql stable set search_path = '' as $$
  select coalesce(h ->> 'cf-connecting-ip', split_part(h ->> 'x-forwarded-for', ',', 1), 'unknown')
  from (select nullif(current_setting('request.headers', true), '')::jsonb h) x;
$$;

-- Is this name locked for this device? (A row with no device tag comes from an older copy of the student page, which only held a name while it was open.)
create or replace function private.locked(p public.players, p_device text) returns boolean
language sql stable set search_path = '' as $$
  select coalesce(p.kicked or (not p.free and case when p.device is null then p.seen_at > now() - interval '20 seconds' else p.device is distinct from left(p_device, 60) end), false);
$$;

-- Look up a code. Wrong guesses are limited so nobody can hunt for a live code.
-- p_device is a random tag the device made for itself. A name is locked to the device that took it until they leave or the teacher unlocks it.
drop function if exists public.s_find(text);
create or replace function public.s_find(p_code text, p_device text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.sessions; me text := coalesce(private.ip(), 'unknown');
begin
  if (select count(*) from public.code_misses where ip = me and at > now() - interval '10 minutes') >= 150 then
    return jsonb_build_object('error', 'Too many tries. Wait a few minutes, then try again.'); end if;
  select * into s from public.sessions x where x.code = p_code and private.live(x);
  if s.id is null then
    delete from public.code_misses where at < now() - interval '1 hour';
    insert into public.code_misses (ip) values (me);
    return jsonb_build_object('error', 'That code isn''t open. Check the board and try again.');
  end if;
  return jsonb_build_object('class', private.names(private.ids(s)),
    'classes', (select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name) order by lower(k.name), k.id) from public.classes k where k.id = any(private.ids(s))),
    'students', coalesce((select jsonb_agg(jsonb_build_object('id', st.id, 'name', st.name, 'class_id', st.class_id,
        'taken', private.locked(p, p_device)) order by lower(st.name))
      from public.students st left join public.players p on p.student_id = st.id and p.session_id = s.id where st.class_id = any(private.ids(s))), '[]'::jsonb));
end $$;

drop function if exists public.s_join(text, uuid);
create or replace function public.s_join(p_code text, p_student uuid, p_device text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.sessions; p public.players; st public.students; t uuid;
begin
  select * into s from public.sessions x where x.code = p_code and private.live(x);
  select * into st from public.students where id = p_student and class_id = any(private.ids(s));
  if s.id is null or st.id is null then return jsonb_build_object('error', 'That session isn''t open any more.'); end if;
  select * into p from public.players where session_id = s.id and student_id = p_student for update;
  if p.kicked then return jsonb_build_object('error', 'Your teacher has closed this name for now. Please talk to your teacher.'); end if;
  if private.locked(p, p_device) then return jsonb_build_object('error', 'Someone is already playing as ' || st.name || '. If that''s your name, tell your teacher.'); end if;
  -- one device, one student: a name this device had before is free again
  update public.players set free = true, token = gen_random_uuid() where session_id = s.id and student_id <> p_student and device = left(p_device, 60);
  insert into public.players (session_id, student_id, device) values (s.id, p_student, left(p_device, 60))
    on conflict (session_id, student_id) do update set token = gen_random_uuid(), seen_at = now(), game = null, away = false, free = false, device = excluded.device
      where not private.locked(players, excluded.device) -- if two devices ask at the same moment, only the first gets the name
    returning token into t;
  if t is null then return jsonb_build_object('error', 'Someone is already playing as ' || st.name || '. If that''s your name, tell your teacher.'); end if;
  return jsonb_build_object('token', t, 'name', st.name);
end $$;

-- Every few seconds each device says what it's doing and hears back what it's allowed to do
create or replace function public.s_beat(p_token uuid, p_game text, p_away boolean, p_secs int, p_v text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare s public.sessions; p public.players; st public.students; tag text; ys int[]; own int;
begin
  update public.players set seen_at = now(), game = left(p_game, 40), away = coalesce(p_away, false), secs = secs + greatest(0, least(coalesce(p_secs, 0), 30))
    where token = p_token and not kicked returning * into p;
  if p.token is null then return jsonb_build_object('state', 'out'); end if;
  select * into s from public.sessions where id = p.session_id;
  if not private.live(s) then return jsonb_build_object('state', 'ended'); end if;
  select * into st from public.students where id = p.student_id;
  tag := s.v::text; own := st.year;
  -- "span" means everyone starts at their own year: the student's, or their class's. Without it a session is set to a single year, which starts both
  -- year groups of a class there. A student working at some other year keeps it
  select coalesce(years, array[year]) into ys from public.classes where id = st.class_id;
  if s.settings ? 'span' then own := coalesce(own, ys[1]);
  elsif cardinality(ys) > 1 and own = any(ys) then own := null; end if;
  return jsonb_build_object('state', case when s.paused or p.paused then 'paused' else 'play' end, 'all', s.paused, 'v', tag,
      'left', case when s.ends_at is null then null else extract(epoch from s.ends_at - now())::int end)
    || case when tag is distinct from p_v then jsonb_build_object('name', st.name, 'levels', st.levels, 'plan', st.plan,
      'settings', s.settings || jsonb_build_object('year', coalesce(own, (s.settings ->> 'year')::int))) else '{}'::jsonb end;
end $$;

-- p: cid, game, subject, skill, level, q, opts, a, picked, ok, ms, rate (the new adaptive level, or null when locked)
create or replace function public.s_answer(p_token uuid, p jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare pl public.players; s public.sessions;
begin
  select * into pl from public.players where token = p_token and not kicked;
  if pl.token is null then return false; end if;
  select * into s from public.sessions where id = pl.session_id;
  -- an answer given just before the bell still counts
  if s.ended_at < now() - interval '1 minute' or s.ends_at < now() - interval '1 minute' then return false; end if;
  if p ->> 'subject' not in ('maths', 'english', 'hass', 'science', 'tech', 'health', 'arts', 'languages') or pg_column_size(p) > 4000
    or (select count(*) from public.answers where session_id = s.id and student_id = pl.student_id) >= 2000 then return false; end if;
  insert into public.answers (session_id, student_id, class_id, cid, game, subject, skill, level, q, opts, a, picked, ok, ms)
    values (s.id, pl.student_id, (select class_id from public.students where id = pl.student_id), left(p ->> 'cid', 40), left(p ->> 'game', 40), p ->> 'subject', left(p ->> 'skill', 80), (p ->> 'level')::int,
      left(p ->> 'q', 400), coalesce(p -> 'opts', '[]'::jsonb), left(p ->> 'a', 200), left(p ->> 'picked', 200), (p ->> 'ok')::boolean, greatest(0, least((p ->> 'ms')::numeric, 3600000))::int)
    on conflict do nothing;
  if found and p ->> 'rate' is not null then
    update public.students set levels = levels || jsonb_build_object(p ->> 'subject', jsonb_build_object('rate', greatest(-1, least((p ->> 'rate')::numeric, 12.99)), 'n', coalesce((levels -> (p ->> 'subject') ->> 'n')::int, 0) + 1))
      where id = pl.student_id;
  end if;
  return true;
end $$;

create or replace function public.s_leave(p_token uuid) returns void
language sql security definer set search_path = '' as $$
  update public.players set seen_at = now() - interval '1 hour', game = null, free = true, token = gen_random_uuid() where token = p_token;
$$;

-- The student's saved game progress. A token still works for a few minutes after the session ends, so the last save isn't lost.
create or replace function private.saver(p_token uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select p.student_id from public.players p join public.sessions s on s.id = p.session_id
    where p.token = p_token and not p.kicked and s.started_at > now() - interval '11 hours'
      and coalesce(s.ended_at, s.ends_at, now()) > now() - interval '5 minutes' and coalesce(s.ends_at, now()) > now() - interval '5 minutes';
$$;
create or replace function public.s_saves(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from public.saves where student_id = private.saver(p_token);
$$;

-- p: { key: "new value", or null to delete it }. Gives false when there's nothing to save to, or it's far bigger than any game needs.
create or replace function public.s_save(p_token uuid, p jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare st uuid := private.saver(p_token);
begin
  if st is null or jsonb_typeof(p) is distinct from 'object' then return false; end if;
  if exists (select 1 from jsonb_each_text(p) e where char_length(e.key) not between 1 and 120 or char_length(e.value) > 400000) then return false; end if;
  if (select count(*) + coalesce(sum(char_length(v)), 0) / 10000 from public.saves where student_id = st and not p ? k)
     + (select count(*) + coalesce(sum(char_length(e.value)), 0) / 10000 from jsonb_each_text(p) e where e.value is not null) > 300 then return false; end if;
  delete from public.saves where student_id = st and k in (select e.key from jsonb_each_text(p) e where e.value is null);
  insert into public.saves (student_id, k, v) select st, e.key, e.value from jsonb_each_text(p) e where e.value is not null
    on conflict (student_id, k) do update set v = excluded.v, at = now();
  return true;
end $$;

-- ---------- who can call what ----------
revoke all on schema private from public, anon, authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
do $$ declare f record; begin
  for f in select p.oid::regprocedure sig, p.proname from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname ~ '^[ts]_' loop
    execute format('revoke execute on function %s from public, anon, authenticated', f.sig);
    execute format('grant execute on function %s to %s', f.sig, case when f.proname like 't\_%' then 'authenticated' else 'anon, authenticated' end);
  end loop;
end $$;
