-- =========================================================
-- MATRIMONY WEBSITE — SUCCESS STORIES
-- =========================================================

create table success_stories (
  id uuid primary key default gen_random_uuid(),
  couple_names text not null,
  description text not null,
  quote text,
  photo_storage_path text,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table success_stories enable row level security;

-- anyone logged in can read published stories
create policy success_stories_select_published
  on success_stories for select
  using (is_published = true);

create policy success_stories_admin_all
  on success_stories for all
  using (is_admin())
  with check (is_admin());
