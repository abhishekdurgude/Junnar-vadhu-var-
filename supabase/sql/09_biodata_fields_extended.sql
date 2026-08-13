-- =========================================================
-- MATRIMONY WEBSITE — EXTENDED BIODATA FIELDS (round 2)
-- Adds physical details, horoscope details, structured family
-- info, and structured partner-expectation fields.
-- =========================================================

alter table profiles
  -- Physical details
  add column if not exists weight_kg numeric,
  add column if not exists spectacle_lens text,
  add column if not exists complexion text,
  add column if not exists gotra text,
  add column if not exists mangal text,
  add column if not exists diet text,

  -- Horoscope details
  add column if not exists nakshatra text,
  add column if not exists charan text,

  -- Structured family background
  add column if not exists father_name text,
  add column if not exists mother_name text,
  add column if not exists brother text,
  add column if not exists sister text,
  add column if not exists mama text,
  add column if not exists relatives text,
  add column if not exists parents_residing_in text,
  add column if not exists native_place text,
  add column if not exists family_wealth text,

  -- Structured partner expectations
  add column if not exists expected_age_diff text,
  add column if not exists expected_height text,
  add column if not exists expected_education text,
  add column if not exists expected_occupation text,
  add column if not exists expected_mangal text,
  add column if not exists preferred_city text;

drop view if exists profiles_with_age;

create view profiles_with_age as
select p.*,
  extract(year from age(current_date, p.date_of_birth))::int as age
from profiles p;
