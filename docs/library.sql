-- Run once in the project's Supabase SQL editor.
create table if not exists public.alun_library (
  owner uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision > 0),
  library jsonb not null check (octet_length(library::text) <= 5000000)
);
alter table public.alun_library enable row level security;
revoke all on public.alun_library from anon, authenticated;
grant select, insert, update on public.alun_library to authenticated;
drop policy if exists own_library on public.alun_library;
create policy own_library on public.alun_library for all to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
