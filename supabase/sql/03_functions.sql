-- =========================================================
-- MATRIMONY WEBSITE — SECURITY-DEFINER FUNCTIONS
-- =========================================================

-- ---------------------------------------------------------
-- record_profile_view(profile_id)
-- Logs a profile view. Does not touch credits.
-- ---------------------------------------------------------
create or replace function record_profile_view(target_profile_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from profiles
    where id = target_profile_id
      and is_active = true
      and profile_type = visible_profile_type()
  ) then
    raise exception 'Profile not visible';
  end if;

  insert into profile_views (viewer_id, profile_id)
  values (auth.uid(), target_profile_id);
end;
$$;

grant execute on function record_profile_view(uuid) to authenticated;

-- ---------------------------------------------------------
-- profile_view_count(profile_id)
-- Returns total view count for a profile (for admin/owner display).
-- ---------------------------------------------------------
create or replace function profile_view_count(target_profile_id uuid)
returns bigint
language sql
security definer
stable
as $$
  select count(*) from profile_views where profile_id = target_profile_id;
$$;

grant execute on function profile_view_count(uuid) to authenticated;

-- ---------------------------------------------------------
-- view_contact(profile_id)
-- Central, security-definer gateway for revealing phone numbers.
-- Enforces: login, visibility, credits, dedup, then returns phone.
-- ---------------------------------------------------------
create or replace function view_contact(target_profile_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone text;
  v_already_viewed boolean;
  v_credits int;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  -- visibility check
  if not exists (
    select 1 from profiles
    where id = target_profile_id
      and is_active = true
      and profile_type = visible_profile_type()
  ) then
    raise exception 'Profile not visible';
  end if;

  -- look up the phone number first — if there isn't one on file,
  -- don't touch credits or log a view at all
  select phone_number into v_phone
  from profile_private
  where profile_id = target_profile_id;

  if v_phone is null then
    return null;
  end if;

  -- already viewed? return cached phone, no credit deduction
  select exists (
    select 1 from contact_views
    where viewer_id = auth.uid() and profile_id = target_profile_id
  ) into v_already_viewed;

  if not v_already_viewed then
    select credits_remaining into v_credits
    from contact_credits
    where profile_id = auth.uid()
    for update;

    if v_credits is null or v_credits <= 0 then
      raise exception 'No contact views remaining';
    end if;

    update contact_credits
    set credits_remaining = credits_remaining - 1
    where profile_id = auth.uid();

    insert into contact_views (viewer_id, profile_id)
    values (auth.uid(), target_profile_id);
  end if;

  return v_phone;
end;
$$;

grant execute on function view_contact(uuid) to authenticated;

-- ---------------------------------------------------------
-- my_contact_credits()
-- Convenience wrapper for the frontend.
-- ---------------------------------------------------------
create or replace function my_contact_credits()
returns int
language sql
security definer
stable
as $$
  select credits_remaining from contact_credits where profile_id = auth.uid();
$$;

grant execute on function my_contact_credits() to authenticated;

-- ---------------------------------------------------------
-- admin_dashboard_stats()
-- Aggregated counts for the admin dashboard.
-- ---------------------------------------------------------
create or replace function admin_dashboard_stats()
returns table (
  total_profiles bigint,
  male_count bigint,
  female_count bigint,
  divorced_male_count bigint,
  divorced_female_count bigint,
  active_profiles bigint,
  inactive_profiles bigint,
  total_profile_views bigint,
  total_contact_views bigint
)
language sql
security definer
stable
as $$
  select
    (select count(*) from profiles),
    (select count(*) from profiles where profile_type = 'male'),
    (select count(*) from profiles where profile_type = 'female'),
    (select count(*) from profiles where profile_type = 'divorced_male'),
    (select count(*) from profiles where profile_type = 'divorced_female'),
    (select count(*) from profiles where is_active = true),
    (select count(*) from profiles where is_active = false),
    (select count(*) from profile_views),
    (select count(*) from contact_views)
  where is_admin();
$$;

grant execute on function admin_dashboard_stats() to authenticated;
