// Admin-only script to create a login + matrimony profile.
// Run with: node scripts/create-profile.mjs
// Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars (service role key,
// never expose this in the frontend).

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars first.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

// ---- Edit these values for each new profile ----
const input = {
  email: 'example@example.com',
  password: 'ChangeMe123!',
  phone_number: '+919999999999',
  profile: {
    profile_type: 'female', // male | female | divorced_male | divorced_female
    full_name: 'Priya Sharma',
    date_of_birth: '1997-04-12',
    gender: 'Female',
    marital_status: 'Never Married',
    country: 'India',
    state: 'Maharashtra',
    city: 'Mumbai',
    area: 'Andheri',
    education: 'BE Computer Science',
    college: 'VJTI',
    qualification: 'B.Tech',
    occupation: 'Software Engineer',
    company: 'Acme Corp',
    experience_years: 4,
    income_lpa: 12,
    height_cm: 165,
    about_me: 'Software professional who enjoys travelling and reading.',
    hobbies: 'Reading, Travelling, Cooking',
    lifestyle: 'Non-smoker, occasional drinker',
    religion: 'Hindu',
    caste: 'Maratha',
    blood_group: 'AB+',
    rashi: 'Karka',
    gan: 'Rakshas',
    nadi: 'Antya',
    devak: 'Panchpali - Keli',
    birth_place: 'Otur, Junnar',
    birth_time: '6:00 AM',
    father_occupation: 'Farmer',
    mother_occupation: 'Homemaker',
    siblings: '1 younger brother',
    partner_expectations: 'Same field, well-educated, employed, non-addictive',
    is_active: false,
  },
};
// --------------------------------------------------

async function main() {
  const { data: userData, error: userError } = await supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
  });

  if (userError) {
    console.error('Failed to create auth user:', userError.message);
    process.exit(1);
  }

  const userId = userData.user.id;
  console.log('Created auth user:', userId);

  const { error: profileError } = await supabase.from('profiles').insert({
    id: userId,
    ...input.profile,
  });

  if (profileError) {
    console.error('Failed to create profile:', profileError.message);
    process.exit(1);
  }

  const { error: privateError } = await supabase.from('profile_private').insert({
    profile_id: userId,
    phone_number: input.phone_number,
  });

  if (privateError) {
    console.error('Failed to create profile_private row:', privateError.message);
    process.exit(1);
  }

  console.log('Profile created successfully. Remember to upload photos and set is_active = true.');
}

main();
