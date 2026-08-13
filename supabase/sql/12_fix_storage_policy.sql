-- =========================================================
-- FIX: storage RLS assumed every photo lives at
-- <profile_id>/<filename> in the bucket. Bulk-imported photos
-- were uploaded flat at the bucket root instead, so that
-- folder-based check never matched for regular viewers (only
-- admin could see them, via the unconditional admin policy).
-- Switch to matching directly against profile_photos.storage_path,
-- which works regardless of folder structure.
-- =========================================================

drop policy if exists storage_profile_photos_select on storage.objects;

create policy storage_profile_photos_select
  on storage.objects for select
  using (
    bucket_id = 'profile-photos'
    and exists (
      select 1 from profile_photos pp
      join profiles p on p.id = pp.profile_id
      where pp.storage_path = storage.objects.name
        and (
          p.id = auth.uid()
          or (p.is_active = true and p.profile_type = visible_profile_type())
        )
    )
  );
