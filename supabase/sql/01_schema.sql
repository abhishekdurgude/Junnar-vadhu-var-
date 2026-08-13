-- =========================================================
-- MATRIMONY WEBSITE — SCHEMA
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------
-- ENUM TYPES
-- ---------------------------------------------------------
create type profile_type as enum ('male', 'female', 'divorced_male', 'divorced_female');

-- ---------------------------------------------------------
-- ADMIN USERS
-- Maps an auth.users id to admin status. Admin actions are
-- performed with the service_role key from a trusted backend,
-- this table is used only to let RLS recognize admins if an
-- admin ever needs to log in through normal Supabase auth.
-- ---------------------------------------------------------
create table admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- PROFILES
-- Main matrimony profile data. One row per auth user.
-- ---------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  profile_type profile_type not null,

  full_name text not null,
  date_of_birth date not null,
  gender text not null,
  marital_status text not null,

  country text,
  state text,
  city text,
  area text,

  education text,
  college text,
  qualification text,

  occupation text,
  company text,
  experience_years int,
  income_lpa numeric,

  height_cm int,
  about_me text,
  hobbies text,
  lifestyle text,

  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_type_active on profiles(profile_type, is_active);
create index idx_profiles_city on profiles(city);
create index idx_profiles_income on profiles(income_lpa);

-- age is derived, not stored, to avoid drift
create or replace view profiles_with_age as
select p.*,
  extract(year from age(current_date, p.date_of_birth))::int as age
from profiles p;

-- ---------------------------------------------------------
-- PROFILE_PRIVATE
-- Sensitive contact info, kept separate from `profiles` so it
-- can never be selected directly by normal users.
-- ---------------------------------------------------------
create table profile_private (
  profile_id uuid primary key references profiles(id) on delete cascade,
  phone_number text not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- PROFILE_PHOTOS
-- ---------------------------------------------------------
create table profile_photos (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  storage_path text not null,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_profile_photos_profile on profile_photos(profile_id);

-- one primary photo per profile
create unique index uq_profile_photos_primary
  on profile_photos(profile_id)
  where is_primary;

-- ---------------------------------------------------------
-- PROFILE_VIEWS
-- Tracks who viewed which profile (does not consume credit).
-- ---------------------------------------------------------
create table profile_views (
  id uuid primary key default gen_random_uuid(),
  viewer_id uuid not null references profiles(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  viewed_at timestamptz not null default now()
);

create index idx_profile_views_profile on profile_views(profile_id);
create index idx_profile_views_viewer on profile_views(viewer_id);

-- ---------------------------------------------------------
-- CONTACT_VIEWS
-- Tracks unique contact unlocks. One row per (viewer, profile).
-- ---------------------------------------------------------
create table contact_views (
  id uuid primary key default gen_random_uuid(),
  viewer_id uuid not null references profiles(id) on delete cascade,
  profile_id uuid not null references profiles(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  unique (viewer_id, profile_id)
);

create index idx_contact_views_viewer on contact_views(viewer_id);

-- ---------------------------------------------------------
-- CONTACT CREDITS
-- Per-user remaining credit balance.
-- ---------------------------------------------------------
create table contact_credits (
  profile_id uuid primary key references profiles(id) on delete cascade,
  credits_remaining int not null default 10,
  updated_at timestamptz not null default now()
);

-- keep updated_at fresh
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

create trigger trg_profile_private_updated_at
  before update on profile_private
  for each row execute function set_updated_at();

create trigger trg_contact_credits_updated_at
  before update on contact_credits
  for each row execute function set_updated_at();

-- give every new profile a starting credit balance automatically
create or replace function init_contact_credits()
returns trigger language plpgsql as $$
begin
  insert into contact_credits(profile_id, credits_remaining)
  values (new.id, 10)
  on conflict (profile_id) do nothing;
  return new;
end;
$$;

create trigger trg_init_contact_credits
  after insert on profiles
  for each row execute function init_contact_credits();
