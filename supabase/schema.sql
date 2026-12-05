-- CoopHero farm data: run once in Supabase (SQL Editor > New query > Run).
-- Safe to run again: it only creates what is missing and replaces policies.
--
-- One farm per owner. farm_members lets workers share the farm later
-- (owner adds them); every table is locked with row level security so a
-- signed-in user only ever sees farms they belong to.

create table if not exists public.farms (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null default '',
  -- Everything on the Settings page: farm, houses, daily log, alerts, limits.
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.farm_members (
  farm_id uuid not null references public.farms on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  role text not null default 'worker' check (role in ('owner', 'worker')),
  primary key (farm_id, user_id)
);

-- One row per house per day, from the "Log today" window.
create table if not exists public.daily_logs (
  farm_id uuid not null references public.farms on delete cascade,
  house text not null check (length(house) between 1 and 40),
  day date not null,
  deaths integer not null default 0 check (deaths between 0 and 100000),
  feed numeric(8, 2) not null default 0 check (feed between 0 and 10000), -- bags
  water integer check (water between 0 and 1000000), -- litres
  eggs integer check (eggs between 0 and 1000000),
  problems text[] not null default '{}',
  note text not null default '' check (length(note) <= 200),
  logged_by text not null default '' check (length(logged_by) <= 60),
  logged_at text not null default '' check (length(logged_at) <= 5), -- HH:MM, farm time
  updated_by uuid default auth.uid() references auth.users on delete set null,
  updated_at timestamptz not null default now(),
  primary key (farm_id, house, day)
);

-- Alerts someone marked fixed.
create table if not exists public.alert_fixes (
  farm_id uuid not null references public.farms on delete cascade,
  alert_id text not null check (length(alert_id) <= 80),
  fixed_by text not null default '' check (length(fixed_by) <= 60),
  fixed_at text not null default '' check (length(fixed_at) <= 5),
  updated_by uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now(),
  primary key (farm_id, alert_id)
);

-- Membership checks. security definer so policies don't recurse into farm_members.
create or replace function public.is_member(f uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from farm_members where farm_id = f and user_id = auth.uid());
$$;

create or replace function public.is_owner(f uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from farm_members where farm_id = f and user_id = auth.uid() and role = 'owner');
$$;

-- The person who creates a farm is its owner.
create or replace function public.add_farm_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into farm_members (farm_id, user_id, role) values (new.id, new.owner, 'owner')
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists farms_owner on public.farms;
create trigger farms_owner after insert on public.farms
  for each row execute function public.add_farm_owner();

create or replace function public.touch() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists farms_touch on public.farms;
create trigger farms_touch before update on public.farms
  for each row execute function public.touch();
drop trigger if exists logs_touch on public.daily_logs;
create trigger logs_touch before update on public.daily_logs
  for each row execute function public.touch();

alter table public.farms enable row level security;
alter table public.farm_members enable row level security;
alter table public.daily_logs enable row level security;
alter table public.alert_fixes enable row level security;

drop policy if exists "members read farm" on public.farms;
create policy "members read farm" on public.farms for select to authenticated
  using (public.is_member(id));
drop policy if exists "create own farm" on public.farms;
create policy "create own farm" on public.farms for insert to authenticated
  with check (owner = auth.uid());
drop policy if exists "owner edits farm" on public.farms;
create policy "owner edits farm" on public.farms for update to authenticated
  using (public.is_owner(id)) with check (public.is_owner(id));

drop policy if exists "members read members" on public.farm_members;
create policy "members read members" on public.farm_members for select to authenticated
  using (public.is_member(farm_id));
drop policy if exists "owner adds members" on public.farm_members;
create policy "owner adds members" on public.farm_members for insert to authenticated
  with check (public.is_owner(farm_id) and role = 'worker');
drop policy if exists "owner removes members" on public.farm_members;
create policy "owner removes members" on public.farm_members for delete to authenticated
  using (public.is_owner(farm_id) and role = 'worker');

drop policy if exists "members read logs" on public.daily_logs;
create policy "members read logs" on public.daily_logs for select to authenticated
  using (public.is_member(farm_id));
drop policy if exists "members add logs" on public.daily_logs;
create policy "members add logs" on public.daily_logs for insert to authenticated
  with check (public.is_member(farm_id));
drop policy if exists "members edit logs" on public.daily_logs;
create policy "members edit logs" on public.daily_logs for update to authenticated
  using (public.is_member(farm_id)) with check (public.is_member(farm_id));
drop policy if exists "owner deletes logs" on public.daily_logs;
create policy "owner deletes logs" on public.daily_logs for delete to authenticated
  using (public.is_owner(farm_id));

drop policy if exists "members read fixes" on public.alert_fixes;
create policy "members read fixes" on public.alert_fixes for select to authenticated
  using (public.is_member(farm_id));
drop policy if exists "members add fixes" on public.alert_fixes;
create policy "members add fixes" on public.alert_fixes for insert to authenticated
  with check (public.is_member(farm_id));
drop policy if exists "members edit fixes" on public.alert_fixes;
create policy "members edit fixes" on public.alert_fixes for update to authenticated
  using (public.is_member(farm_id)) with check (public.is_member(farm_id));
drop policy if exists "owner deletes fixes" on public.alert_fixes;
create policy "owner deletes fixes" on public.alert_fixes for delete to authenticated
  using (public.is_owner(farm_id));

-- Only signed-in users reach these tables; the public (anon) role gets nothing.
revoke all on public.farms, public.farm_members, public.daily_logs, public.alert_fixes from anon;
grant select, insert, update on public.farms to authenticated;
grant select, insert, delete on public.farm_members to authenticated;
grant select, insert, update, delete on public.daily_logs, public.alert_fixes to authenticated;
revoke execute on function public.is_member(uuid), public.is_owner(uuid) from anon, public;
grant execute on function public.is_member(uuid), public.is_owner(uuid) to authenticated;
