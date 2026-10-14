-- Run once in Supabase SQL Editor. Safe to rerun: preserves existing game data.
create table if not exists public.game_state (
  id integer primary key check (id = 1),
  version integer not null default 0 check (version >= 0),
  body jsonb not null
);
alter table public.game_state enable row level security;
-- Hands must NEVER be available through the browser's Supabase Data API.
revoke all on table public.game_state from anon, authenticated;
grant select, insert, update, delete on table public.game_state to service_role;
insert into public.game_state(id, version, body) values (1, 0,
'{"players":[],"phase":"lobby","turn":"","host":"","round":0,"bid":null,"bidder":"","log":[],"result":"","winner":"","rev":0}'::jsonb)
on conflict (id) do nothing;
