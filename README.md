# Junnar Vadhu Var — Matrimony Website

React + Supabase implementation of the four-login-type matrimony platform.

## Stack

- Frontend: React 19 + TypeScript + Vite + React Router
- Backend: Supabase (Postgres, Auth, Storage, RLS, RPC functions)

## Setup

### 1. Create a Supabase project

Create a project at https://supabase.com, then note the Project URL and anon key.

### 2. Run the SQL migrations

In the Supabase SQL editor, run these files **in order**:

1. `supabase/sql/01_schema.sql`
2. `supabase/sql/02_rls.sql`
3. `supabase/sql/03_functions.sql`
4. `supabase/sql/04_storage.sql`

### 3. Configure the frontend

```bash
cp .env.example .env
# fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

### 4. Make yourself an admin

After you sign up/create an auth user for yourself in Supabase Auth (dashboard →
Authentication → Users → Add user), insert a row into `admin_users`:

```sql
insert into admin_users (id, full_name) values ('<your-auth-user-id>', 'Your Name');
```

Log in with that account and you'll land on `/admin`.

### 5. Create matrimony profiles (backend-only)

Users never self-register. Every login + profile is created from the backend using
the service role key:

```bash
export SUPABASE_URL=https://your-project.supabase.co
export SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # never expose this in the frontend
node scripts/create-profile.mjs
```

Edit the `input` object at the top of `scripts/create-profile.mjs` for each new
profile, then re-run. This creates the Supabase Auth user, the `profiles` row, and
the `profile_private` phone number row (`is_active` defaults to `false`).

After creating a profile, log in as an admin at `/admin/profiles` to:

- upload photos (first upload becomes the primary photo automatically)
- edit any field
- activate the profile once it's ready to appear in search

## How the core rules are enforced

- **Visibility** (male↔female, divorced male↔divorced female) is enforced by
  Postgres RLS via `visible_profile_type()` in `02_rls.sql` — not just in the
  frontend, so it can't be bypassed by calling the API directly.
- **Phone numbers** live in a separate `profile_private` table with no direct
  SELECT policy for normal users. The only way to read a phone number is the
  `view_contact(profile_id)` RPC (`03_functions.sql`), which checks auth,
  visibility, and remaining credit, then deducts a credit only on a
  first-time view before returning the number.
- **Profile views** (`record_profile_view`) are logged separately and never
  touch credits.
- **Contact credits** start at 10 per user (`contact_credits` table, seeded by
  a trigger on profile creation) and are only ever mutated inside
  `view_contact()`.

## Project structure

```
src/
  lib/            supabase client, signed photo URL helper
  context/        auth context (session, profile, isAdmin)
  components/     Navbar, route guards
  pages/          Login, profile list/search, profile detail, my account
  pages/admin/    dashboard, profile list, profile edit + photo management
  types/          shared TS types
supabase/sql/     schema, RLS, RPC functions, storage policies
scripts/          service-role script for creating logins + profiles
```

## Explicitly out of scope (per plan)

No send/accept/reject interest, no likes/shortlists, no chat/messaging, no
user-created profiles, no profile verification workflow.
