-- =========================================================
-- FIX: clean up orphaned contact_credits rows (created for
-- pure biodata profiles that never had a matching auth.users
-- login) before the new FK to auth.users can be added, and
-- stop init_contact_credits() from creating more of them.
-- =========================================================

delete from contact_credits
where profile_id not in (select id from auth.users);

delete from profile_views
where viewer_id not in (select id from auth.users);

delete from contact_views
where viewer_id not in (select id from auth.users);

create or replace function init_contact_credits()
returns trigger language plpgsql as $$
begin
  if exists (select 1 from auth.users where id = new.id) then
    insert into contact_credits(profile_id, credits_remaining)
    values (new.id, 10)
    on conflict (profile_id) do nothing;
  end if;
  return new;
end;
$$;
