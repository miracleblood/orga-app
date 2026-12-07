-- Einmal im Supabase-Dashboard ausführen: SQL Editor → New query → einfügen → Run

create table if not exists public.orga_state (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb  not null default '{}'::jsonb,
  version    bigint not null default 1,
  updated_at timestamptz not null default now()
);

-- Jeder Benutzer darf nur seine eigene Zeile sehen und ändern
alter table public.orga_state enable row level security;
grant select, insert, update on public.orga_state to authenticated;

drop policy if exists "orga_select_own" on public.orga_state;
drop policy if exists "orga_insert_own" on public.orga_state;
drop policy if exists "orga_update_own" on public.orga_state;

create policy "orga_select_own" on public.orga_state
  for select using (auth.uid() = user_id);
create policy "orga_insert_own" on public.orga_state
  for insert with check (auth.uid() = user_id);
create policy "orga_update_own" on public.orga_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Wachhalter: harmlose Funktion, die GitHub alle 3 Tage aufruft (.github/workflows/keepalive.yml)
create or replace function public.keepalive() returns integer language sql stable as $$ select 1 $$;
revoke all on function public.keepalive() from public;
grant execute on function public.keepalive() to anon, authenticated;
