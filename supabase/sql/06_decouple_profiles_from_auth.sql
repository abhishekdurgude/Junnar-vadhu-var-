-- =========================================================
-- MATRIMONY WEBSITE — DECOUPLE BIODATA PROFILES FROM LOGINS
-- Most profiles are just biodata to be browsed and never log in
-- themselves. Only the 4 browsing logins need profiles.id = auth.uid().
-- =========================================================

alter table profiles drop constraint if exists profiles_id_fkey;
alter table profiles alter column id set default gen_random_uuid();
