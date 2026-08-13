// Creates a login that can browse profiles WITHOUT having its own
// biodata entry in `profiles` — a pure subscriber/viewer account.
// Run with:
//   export SUPABASE_URL=https://skfkzteancspjgkpyqin.supabase.co
//   export SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
//   node scripts/create-subscriber.mjs

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars first.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

// ---- Edit these values for each new subscriber login ----
const input = {
  email: 'subscriber@example.com',
  password: 'ChangeMe123!',
  full_name: 'Test Subscriber',
  looking_for: 'female', // male | female | divorced_male | divorced_female
};
// -----------------------------------------------------------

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

  const { error: subscriberError } = await supabase.from('subscribers').insert({
    id: userId,
    looking_for: input.looking_for,
    full_name: input.full_name,
  });

  if (subscriberError) {
    console.error('Failed to create subscriber row:', subscriberError.message);
    process.exit(1);
  }

  console.log(`Subscriber created. They can now log in and browse ${input.looking_for} profiles — no biodata entry needed.`);
}

main();
