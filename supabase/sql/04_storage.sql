-- =========================================================
-- MATRIMONY WEBSITE — STORAGE (private bucket for photos)
-- =========================================================

insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', false)
on conflict (id) do nothing;

-- Path convention: profile-photos/<profile_id>/<filename>
-- Users may view photos belonging to profiles visible to them.
create policy storage_profile_photos_select
  on storage.objects for select
  using (
    bucket_id = 'profile-photos'
    and (
      -- own photos
      (storage.foldername(name))[1] = auth.uid()::text
      -- or belongs to a visible, active profile
      or exists (
        select 1 from profiles p
        where p.id::text = (storage.foldername(name))[1]
          and p.is_active = true
          and p.profile_type = visible_profile_type()
      )
    )
  );

create policy storage_profile_photos_admin_all
  on storage.objects for all
  using (bucket_id = 'profile-photos' and is_admin())
  with check (bucket_id = 'profile-photos' and is_admin());
