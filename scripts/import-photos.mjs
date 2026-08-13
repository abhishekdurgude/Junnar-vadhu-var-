// Bulk-migrates photos for the profiles imported from junnarvadhuvar.site
// (supabase/sql/07_import_existing_profiles.sql) by matching each Supabase
// profile's full_name back to the original scraped data, downloading the
// old photo, and re-uploading it to the Supabase storage bucket. Also
// migrates the 3 success-story photos into the same bucket.
//
// Run with:
//   export SUPABASE_URL=https://skfkzteancspjgkpyqin.supabase.co
//   export SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
//   node scripts/import-photos.mjs

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars first.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

// female.json is the parsed original data (name -> image path), produced
// earlier from junnarvadhuvar.site/profiles.js. Re-generate it if missing.
const sourceProfiles = JSON.parse(fs.readFileSync('/tmp/female.json', 'utf8'));

async function main() {
  const { data: dbProfiles, error } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('profile_type', 'female');

  if (error) {
    console.error('Failed to fetch profiles:', error.message);
    process.exit(1);
  }

  let matched = 0;
  let uploaded = 0;
  let skipped = 0;

  for (const source of sourceProfiles) {
    if (!source.image) {
      skipped++;
      continue;
    }

    const dbMatch = dbProfiles.find((p) => p.full_name === source.name);
    if (!dbMatch) {
      console.warn('No DB match for:', source.name);
      skipped++;
      continue;
    }

    matched++;

    const imageUrl = `https://junnarvadhuvar.site/${source.image}`;
    const res = await fetch(imageUrl);
    if (!res.ok) {
      console.warn('Failed to download image for', source.name, res.status);
      skipped++;
      continue;
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    const ext = source.image.split('.').pop() || 'jpg';
    const storagePath = `${dbMatch.id}/main.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(storagePath, buffer, { contentType: `image/${ext}`, upsert: true });

    if (uploadError) {
      console.warn('Upload failed for', source.name, uploadError.message);
      skipped++;
      continue;
    }

    const { error: insertError } = await supabase
      .from('profile_photos')
      .insert({ profile_id: dbMatch.id, storage_path: storagePath, is_primary: true });

    if (insertError) {
      console.warn('DB insert failed for', source.name, insertError.message);
      skipped++;
      continue;
    }

    uploaded++;
    console.log('Uploaded photo for', source.name);
  }

  console.log(`\nProfiles done. matched=${matched} uploaded=${uploaded} skipped=${skipped}`);
}

const SUCCESS_STORY_IMAGES = [
  { coupleNames: 'Pranav & Ashlesha', image: 'images/ashu_ani_pranav.jpg' },
  { coupleNames: 'Pruthviraj & Pooja', image: 'images/prthvi.jpg' },
  { coupleNames: 'Akshay & Dipa', image: 'images/akshay.jpg' },
];

async function importSuccessStoryPhotos() {
  const { data: stories, error } = await supabase
    .from('success_stories')
    .select('id, couple_names');

  if (error) {
    console.error('Failed to fetch success_stories (has the table been created yet?):', error.message);
    return;
  }

  let uploaded = 0;
  let skipped = 0;

  for (const source of SUCCESS_STORY_IMAGES) {
    const dbMatch = stories.find((s) => s.couple_names === source.coupleNames);
    if (!dbMatch) {
      console.warn('No success_stories match for:', source.coupleNames);
      skipped++;
      continue;
    }

    const imageUrl = `https://junnarvadhuvar.site/${source.image}`;
    const res = await fetch(imageUrl);
    if (!res.ok) {
      console.warn('Failed to download image for', source.coupleNames, res.status);
      skipped++;
      continue;
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    const ext = source.image.split('.').pop() || 'jpg';
    const storagePath = `success-stories/${dbMatch.id}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('profile-photos')
      .upload(storagePath, buffer, { contentType: `image/${ext}`, upsert: true });

    if (uploadError) {
      console.warn('Upload failed for', source.coupleNames, uploadError.message);
      skipped++;
      continue;
    }

    const { error: updateError } = await supabase
      .from('success_stories')
      .update({ photo_storage_path: storagePath })
      .eq('id', dbMatch.id);

    if (updateError) {
      console.warn('DB update failed for', source.coupleNames, updateError.message);
      skipped++;
      continue;
    }

    uploaded++;
    console.log('Uploaded success story photo for', source.coupleNames);
  }

  console.log(`Success stories done. uploaded=${uploaded} skipped=${skipped}`);
}

await main();
await importSuccessStoryPhotos();
