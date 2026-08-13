-- =========================================================
-- MATRIMONY WEBSITE — SUBSCRIBER (PROFILE-FREE) LOGINS
-- Lets a login browse profiles without having their own
-- biodata entry in `profiles` at all. They just declare which
-- type they want to see (looking_for) instead of having their
-- own profile_type mapped to the opposite.
-- =========================================================

create table subscribers (
  id uuid primary key references auth.users(id) on delete cascade,
  looking_for profile_type not null,
  full_name text,
  created_at timestamptz not null default now()
);

alter table subscribers enable row level security;

create policy subscribers_select_self
  on subscribers for select
  using (id = auth.uid());

create policy subscribers_admin_all
  on subscribers for all
  using (is_admin())
  with check (is_admin());

-- ---------------------------------------------------------
-- Viewer-side foreign keys currently point at profiles(id),
-- which assumes every viewer has a biodata row. Subscribers
-- don't, so repoint these at auth.users(id) instead — still
-- unique per person, just not tied to having biodata.
-- ---------------------------------------------------------

alter table contact_credits drop constraint if exists contact_credits_profile_id_fkey;
alter table contact_credits
  add constraint contact_credits_profile_id_fkey
  foreign key (profile_id) references auth.users(id) on delete cascade;

alter table profile_views drop constraint if exists profile_views_viewer_id_fkey;
alter table profile_views
  add constraint profile_views_viewer_id_fkey
  foreign key (viewer_id) references auth.users(id) on delete cascade;

alter table contact_views drop constraint if exists contact_views_viewer_id_fkey;
alter table contact_views
  add constraint contact_views_viewer_id_fkey
  foreign key (viewer_id) references auth.users(id) on delete cascade;

-- ---------------------------------------------------------
-- visible_profile_type() now checks subscribers first (their
-- looking_for value IS the visible type directly, no mapping
-- needed) and falls back to the existing profiles-based
-- male<->female / divorced_male<->divorced_female pairing for
-- logins that DO have their own biodata row.
-- ---------------------------------------------------------

create or replace function visible_profile_type()
returns profile_type language sql security definer stable as $$
  select coalesce(
    (select looking_for from subscribers where id = auth.uid()),
    case (select profile_type from profiles where id = auth.uid())
      when 'male' then 'female'::profile_type
      when 'female' then 'male'::profile_type
      when 'divorced_male' then 'divorced_female'::profile_type
      when 'divorced_female' then 'divorced_male'::profile_type
    end
  );
$$;

-- give every new subscriber a starting credit balance too
create trigger trg_init_subscriber_credits
  after insert on subscribers
  for each row execute function init_contact_credits();
