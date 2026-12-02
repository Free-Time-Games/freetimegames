-- Word Wilds class dashboard: run once in Supabase (SQL Editor, then Run)
create extension if not exists pgcrypto with schema extensions;
create table if not exists public.ww_classes (code text primary key, pin_hash text not null, created_at timestamptz default now());
create table if not exists public.ww_progress (code text references public.ww_classes(code) on delete cascade, pupil text, name text, data jsonb, updated_at timestamptz default now(), primary key (code, pupil));
alter table public.ww_classes enable row level security;
alter table public.ww_progress enable row level security;
-- No policies on purpose: the tables can only be reached through the functions below.
create or replace function public.ww_create_class(p_code text, p_pin text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if length(p_code) < 4 or length(p_code) > 12 or length(p_pin) < 4 then return false; end if;
  insert into ww_classes(code, pin_hash) values (upper(p_code), crypt(p_pin, gen_salt('bf'))) on conflict (code) do nothing;
  return exists(select 1 from ww_classes where code = upper(p_code) and pin_hash = crypt(p_pin, pin_hash));
end $$;
create or replace function public.ww_report(p_code text, p_pupil text, p_name text, p_data jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not exists(select 1 from ww_classes where code = upper(p_code)) then return false; end if;
  if length(p_pupil) > 40 or length(p_name) > 30 or pg_column_size(p_data) > 20000 then return false; end if;
  insert into ww_progress(code, pupil, name, data, updated_at) values (upper(p_code), p_pupil, p_name, p_data, now())
  on conflict (code, pupil) do update set name = excluded.name, data = excluded.data, updated_at = now();
  return true;
end $$;
create or replace function public.ww_dashboard(p_code text, p_pin text) returns setof public.ww_progress
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists(select 1 from ww_classes where code = upper(p_code) and pin_hash = crypt(p_pin, pin_hash)) then raise exception 'wrong code or pin'; end if;
  return query select * from ww_progress where code = upper(p_code) order by name;
end $$;
create or replace function public.ww_remove_pupil(p_code text, p_pin text, p_pupil text) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not exists(select 1 from ww_classes where code = upper(p_code) and pin_hash = crypt(p_pin, pin_hash)) then return false; end if;
  delete from ww_progress where code = upper(p_code) and pupil = p_pupil;
  return true;
end $$;
revoke all on function public.ww_create_class(text, text), public.ww_report(text, text, text, jsonb), public.ww_dashboard(text, text), public.ww_remove_pupil(text, text, text) from public;
grant execute on function public.ww_create_class(text, text), public.ww_report(text, text, text, jsonb), public.ww_dashboard(text, text), public.ww_remove_pupil(text, text, text) to anon, authenticated;
