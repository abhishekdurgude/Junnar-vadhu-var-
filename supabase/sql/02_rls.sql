-- =========================================================
-- MATRIMONY WEBSITE — ROW LEVEL SECURITY
-- =========================================================

alter table profiles enable row level security;
alter table profile_private enable row level security;
alter table profile_photos enable row level security;
alter table profile_views enable row level security;
alter table contact_views enable row level security;
alter table contact_credits enable row level security;
alter table admin_users enable row level security;

-- ---------------------------------------------------------
-- HELPER FUNCTIONS
-- ---------------------------------------------------------

-- is the current user an admin?
create or replace function is_admin()
returns boolean language sql security definer stable as $$
  select exists (select 1 from admin_users where id = auth.uid());
$$;

-- profile_type of the current logged-in user
create or replace function my_profile_type()
returns profile_type language sql security definer stable as $$
  select profile_type from profiles where id = auth.uid();
$$;

-- the single profile_type the current user is allowed to see
create or replace function visible_profile_type()
returns profile_type language sql security definer stable as $$
  select case my_profile_type()
    when 'male' then 'female'::profile_type
    when 'female' then 'male'::profile_type
    when 'divorced_male' then 'divorced_female'::profile_type
    when 'divorced_female' then 'divorced_male'::profile_type
  end;
$$;

-- ---------------------------------------------------------
-- PROFILES POLICIES
-- ---------------------------------------------------------

-- users can always read their own profile row
create policy profiles_select_self
  on profiles for select
  using (id = auth.uid());

-- users can read active profiles of the opposite/allowed type
create policy profiles_select_visible
  on profiles for select
  using (
    is_active = true
    and profile_type = visible_profile_type()
  );

-- admins can read everything
create policy profiles_select_admin
  on profiles for select
  using (is_admin());

-- only admins (via service role / admin_users) can write
create policy profiles_insert_admin
  on profiles for insert
  with check (is_admin());

create policy profiles_update_admin
  on profiles for update
  using (is_admin());

create policy profiles_delete_admin
  on profiles for delete
  using (is_admin());

-- ---------------------------------------------------------
-- PROFILE_PRIVATE POLICIES
-- No direct select policy for normal users at all — phone
-- numbers are only ever returned via the view_contact()
-- security-definer function below.
-- ---------------------------------------------------------

create policy profile_private_admin_all
  on profile_private for all
  using (is_admin())
  with check (is_admin());

-- ---------------------------------------------------------
-- PROFILE_PHOTOS POLICIES
-- ---------------------------------------------------------

create policy profile_photos_select_self
  on profile_photos for select
  using (profile_id = auth.uid());

create policy profile_photos_select_visible
  on profile_photos for select
  using (
    exists (
      select 1 from profiles p
      where p.id = profile_photos.profile_id
        and p.is_active = true
        and p.profile_type = visible_profile_type()
    )
  );

create policy profile_photos_admin_all
  on profile_photos for all
  using (is_admin())
  with check (is_admin());

-- ---------------------------------------------------------
-- PROFILE_VIEWS POLICIES
-- Users can insert their own view records and read their own
-- viewing history. Nobody can update/delete these except admin.
-- ---------------------------------------------------------

create policy profile_views_insert_self
  on profile_views for insert
  with check (
    viewer_id = auth.uid()
    and exists (
      select 1 from profiles p
      where p.id = profile_views.profile_id
        and p.is_active = true
        and p.profile_type = visible_profile_type()
    )
  );

create policy profile_views_select_self
  on profile_views for select
  using (viewer_id = auth.uid());

create policy profile_views_admin_all
  on profile_views for all
  using (is_admin())
  with check (is_admin());

-- ---------------------------------------------------------
-- CONTACT_VIEWS POLICIES
-- Rows are only ever written by the view_contact() function
-- (security definer), never directly by users.
-- ---------------------------------------------------------

create policy contact_views_select_self
  on contact_views for select
  using (viewer_id = auth.uid());

create policy contact_views_admin_all
  on contact_views for all
  using (is_admin())
  with check (is_admin());

-- ---------------------------------------------------------
-- CONTACT_CREDITS POLICIES
-- Read-only for the owner; writes happen only inside
-- view_contact() (security definer) or by admin.
-- ---------------------------------------------------------

create policy contact_credits_select_self
  on contact_credits for select
  using (profile_id = auth.uid());

create policy contact_credits_admin_all
  on contact_credits for all
  using (is_admin())
  with check (is_admin());

-- ---------------------------------------------------------
-- ADMIN_USERS POLICIES
-- ---------------------------------------------------------

create policy admin_users_select_self
  on admin_users for select
  using (id = auth.uid());
