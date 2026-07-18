-- ============================================================
-- PLAYER REGISTRATION PLATFORM — PHASE 1 SCHEMA
-- Run this in Supabase: Dashboard -> SQL Editor -> New query -> Run
-- ============================================================

-- 1. ROLES ---------------------------------------------------
-- We reuse Supabase's built-in auth.users table for Organizer & Admin login.
-- Players do NOT get an auth.users row (no verification needed) —
-- they are just rows in the `players` table, tied to a tournament.

create type user_role as enum ('admin', 'organizer');

-- 2. PROFILES (extends auth.users for Admin/Organizer) -------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  role user_role not null default 'organizer',
  is_active boolean not null default true,   -- admin can disable an organizer
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever someone signs up via Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    new.raw_user_meta_data->>'phone',
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'organizer'::public.user_role)
  );
  return new;
end;
$$ language plpgsql security definer
set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. TOURNAMENTS (one per event/season, owned by an organizer) -
create table tournaments (
  id uuid primary key default gen_random_uuid(),
  organizer_id uuid not null references profiles(id) on delete cascade,
  tournament_name text not null,               -- the event/pool players actually register for
  sport text not null,
  season text,
  team_name text,                              -- optional hosting club/brand name shown on cards
  team_logo_url text,
  registration_fee numeric(10,2) default 0,   -- 0 = free, no payment step shown
  qr_code_url text,                            -- organizer's UPI/payment QR image
  is_open boolean not null default true,       -- organizer can close registrations
  -- Configurable form: which fields are required from players
  -- e.g. {"photo": true, "role": true, "payment": true, "email": false, "jersey_number": true}
  field_config jsonb not null default '{
    "photo": true,
    "role": true,
    "payment": true,
    "email": false,
    "jersey_number": false
  }'::jsonb,
  -- List of selectable player roles for this tournament e.g. ["Batsman","Bowler","All-rounder","Wicket-keeper"]
  role_options text[] not null default array['Player'],
  created_at timestamptz not null default now()
);

-- 4. PLAYERS ---------------------------------------------------
create type payment_status as enum ('not_required', 'pending', 'paid');

create table players (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references tournaments(id) on delete cascade,
  player_no int,                         -- auction/display number, organizer can set
  full_name text not null,
  phone text not null,
  email text,
  player_role text,                       -- chosen from tournament.role_options
  photo_url text,
  extra_fields jsonb default '{}'::jsonb, -- any future custom fields, per tournament
  payment_status payment_status not null default 'pending',
  payment_proof_url text,                 -- screenshot player uploads after paying
  added_by_organizer boolean not null default false, -- true if organizer added manually
  is_sold boolean default false,          -- for live auction: sold/unsold
  sold_price numeric(10,2),
  sold_to_team text,
  created_at timestamptz not null default now()
);

create index idx_players_tournament on players(tournament_id);
create index idx_players_phone on players(phone);

-- 5. ENABLE RLS -------------------------------------------------
alter table profiles enable row level security;
alter table tournaments enable row level security;
alter table players enable row level security;

-- Admin-check helper: SECURITY DEFINER so it bypasses RLS when called
-- from inside a policy, instead of recursively re-triggering the same
-- policy on `profiles` (which would error with "infinite recursion
-- detected in policy for relation profiles").
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- 6. POLICIES -----------------------------------------------------

-- PROFILES: users can read their own profile; admins can read/update everyone
create policy "profile_select_own" on profiles
  for select using (auth.uid() = id);

create policy "profile_admin_select_all" on profiles
  for select using (public.is_admin());

create policy "profile_admin_update_all" on profiles
  for update using (public.is_admin());

-- TOURNAMENTS: public can read (needed for the public player registration page);
-- only the owning organizer (or admin) can insert/update/delete
create policy "tournament_public_read" on tournaments
  for select using (true);

create policy "tournament_organizer_insert" on tournaments
  for insert with check (
    organizer_id = auth.uid()
    and exists (select 1 from profiles p where p.id = auth.uid() and p.is_active = true)
  );

create policy "tournament_owner_update" on tournaments
  for update using (
    organizer_id = auth.uid() or public.is_admin()
  );

create policy "tournament_owner_delete" on tournaments
  for delete using (
    organizer_id = auth.uid() or public.is_admin()
  );

-- PLAYERS: public can INSERT (self-registration, no login needed) and SELECT
-- (needed for live auction / public squad viewing pages);
-- only the tournament's organizer (or admin) can UPDATE/DELETE
create policy "players_public_read" on players
  for select using (true);

create policy "players_public_register" on players
  for insert with check (
    exists (
      select 1 from tournaments t
      where t.id = tournament_id
      and (t.is_open = true or t.organizer_id = auth.uid())
    )
  );

create policy "players_organizer_update" on players
  for update using (
    exists (
      select 1 from tournaments t
      where t.id = tournament_id
      and (t.organizer_id = auth.uid() or public.is_admin())
    )
  );

create policy "players_organizer_delete" on players
  for delete using (
    exists (
      select 1 from tournaments t
      where t.id = tournament_id
      and (t.organizer_id = auth.uid() or public.is_admin())
    )
  );

-- 7. STORAGE BUCKETS (run once) ------------------------------------
insert into storage.buckets (id, name, public) values ('player-photos', 'player-photos', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('payment-proofs', 'payment-proofs', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('team-assets', 'team-assets', true)
  on conflict (id) do nothing;

-- Allow anyone to upload to these buckets (players aren't logged in)
create policy "public_upload_photos" on storage.objects
  for insert with check (bucket_id = 'player-photos');
create policy "public_read_photos" on storage.objects
  for select using (bucket_id = 'player-photos');

create policy "public_upload_proofs" on storage.objects
  for insert with check (bucket_id = 'payment-proofs');
create policy "public_read_proofs" on storage.objects
  for select using (bucket_id = 'payment-proofs');

create policy "org_upload_assets" on storage.objects
  for insert with check (bucket_id = 'team-assets' and auth.role() = 'authenticated');
create policy "public_read_assets" on storage.objects
  for select using (bucket_id = 'team-assets');

-- 8. FIRST ADMIN (run manually after your first signup) ------------
-- After you sign up once through the app (as organizer by default),
-- run this once, replacing the email, to promote yourself to admin:
--
-- update profiles set role = 'admin' where email = 'you@example.com';
