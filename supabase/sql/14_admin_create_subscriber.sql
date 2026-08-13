-- =========================================================
-- FIX: subscriber logins (no biodata of their own, just
-- browsing) required two manual steps — create the auth user,
-- then separately remember to insert a matching `subscribers`
-- row with the right looking_for. Skipping/typo'ing step two
-- silently breaks visible_profile_type() for that user (Aditya
-- hit this). This wraps both steps into one atomic call so it
-- can no longer be forgotten.
-- =========================================================

create or replace function admin_create_subscriber(
  p_email text,
  p_password text,
  p_looking_for profile_type,
  p_full_name text
)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid := gen_random_uuid();
begin
  if not is_admin() then
    raise exception 'Only admins can create subscriber logins';
  end if;

  if exists (select 1 from auth.users where email = p_email) then
    raise exception 'A user with this email already exists';
  end if;

  insert into auth.users (
    id, instance_id, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data, aud, role
  ) values (
    v_user_id, '00000000-0000-0000-0000-000000000000', p_email,
    crypt(p_password, gen_salt('bf')),
    now(), now(), now(),
    '{"provider":"email","providers":["email"]}', '{}', 'authenticated', 'authenticated'
  );

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, created_at, updated_at
  ) values (
    gen_random_uuid(), v_user_id, v_user_id::text,
    jsonb_build_object('sub', v_user_id::text, 'email', p_email),
    'email', now(), now()
  );

  insert into subscribers (id, looking_for, full_name)
  values (v_user_id, p_looking_for, p_full_name);

  return v_user_id;
end;
$$;

grant execute on function admin_create_subscriber(text, text, profile_type, text) to authenticated;
