-- Supabase schema for Project Zippy CRM/Research
-- Run this in the Supabase SQL editor

-- Enable required extensions (if not already enabled)
create extension if not exists pgcrypto; -- for gen_random_uuid() in some stacks

-- Clients
create table if not exists public.clients (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  contact text,
  notes text
);

-- Aircrafts
create table if not exists public.aircrafts (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null,
  type text not null,
  regs text,
  speed_kts int
);

-- Airports
create table if not exists public.airports (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id uuid references auth.users(id) on delete set null,
  icao text not null,
  name text,
  city text
);

-- RLS
alter table public.clients enable row level security;
alter table public.aircrafts enable row level security;
alter table public.airports enable row level security;

-- Policies (per-user ownership; adjust to your tenancy model)
create policy if not exists "clients_read_own" on public.clients for select using (auth.uid() = user_id);
create policy if not exists "clients_insert_own" on public.clients for insert with check (auth.uid() = user_id);
create policy if not exists "clients_update_own" on public.clients for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy if not exists "clients_delete_own" on public.clients for delete using (auth.uid() = user_id);

create policy if not exists "aircrafts_read_own" on public.aircrafts for select using (auth.uid() = user_id);
create policy if not exists "aircrafts_insert_own" on public.aircrafts for insert with check (auth.uid() = user_id);
create policy if not exists "aircrafts_update_own" on public.aircrafts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy if not exists "aircrafts_delete_own" on public.aircrafts for delete using (auth.uid() = user_id);

create policy if not exists "airports_read_own" on public.airports for select using (auth.uid() = user_id);
create policy if not exists "airports_insert_own" on public.airports for insert with check (auth.uid() = user_id);
create policy if not exists "airports_update_own" on public.airports for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy if not exists "airports_delete_own" on public.airports for delete using (auth.uid() = user_id);

-- Optional: Allow all authenticated to read (comment out ownership above if you want shared data)
-- create policy if not exists "clients_read_all" on public.clients for select to authenticated using (true);
-- create policy if not exists "aircrafts_read_all" on public.aircrafts for select to authenticated using (true);
-- create policy if not exists "airports_read_all" on public.airports for select to authenticated using (true);
