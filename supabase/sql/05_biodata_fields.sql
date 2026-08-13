-- =========================================================
-- MATRIMONY WEBSITE — EXTENDED BIODATA FIELDS
-- (religion, caste, horoscope details, family info)
-- =========================================================

alter table profiles
  add column if not exists religion text,
  add column if not exists caste text,
  add column if not exists blood_group text,
  add column if not exists rashi text,
  add column if not exists gan text,
  add column if not exists nadi text,
  add column if not exists devak text,
  add column if not exists birth_place text,
  add column if not exists birth_time text,
  add column if not exists father_occupation text,
  add column if not exists mother_occupation text,
  add column if not exists siblings text,
  add column if not exists partner_expectations text;

-- refresh the age view so it still includes every column of profiles
create or replace view profiles_with_age as
select p.*,
  extract(year from age(current_date, p.date_of_birth))::int as age
from profiles p;
