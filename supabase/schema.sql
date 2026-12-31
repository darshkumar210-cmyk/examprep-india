-- Exam Prep India – Supabase schema (Auth profiles + student data + mock attempts)
-- Run this in the Supabase SQL editor or with the Management API.

create extension if not exists pgcrypto;

-- Admin allowlist: emails in this table become admins on signup and stay admins.
create table if not exists public.admin_emails (
  email text primary key,
  created_at timestamptz not null default now()
);

insert into public.admin_emails (email)
values ('saritak9764@gmail.com'), ('darshkumar210@gmail.com')
on conflict (email) do nothing;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Student',
  email text not null default '',
  photo_url text,
  role text not null default 'student' check (role in ('student', 'admin')),
  selected_exams text[] not null default array['ssc-cgl'],
  target_year integer not null default 2027,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  daily_goal_minutes integer not null default 120,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  test_id text not null default '',
  test_title text not null default 'Test',
  exam_slug text,
  score numeric not null default 0,
  max_marks numeric not null default 0,
  correct_count integer not null default 0,
  incorrect_count integer not null default 0,
  unanswered_count integer not null default 0,
  accuracy numeric not null default 0,
  time_taken_seconds integer not null default 0,
  attempt_type text not null default 'mock' check (attempt_type in ('mock', 'daily', 'quiz', 'practice')),
  created_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  item_type text not null default 'question',
  item_id text not null default '',
  title text not null default '',
  exam_slug text,
  subject text,
  href text,
  created_at timestamptz not null default now()
);

create table if not exists public.study_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  subject text,
  target_date text,
  duration_minutes integer not null default 45,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  message text not null default '',
  href text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Server-scored mock attempts (read/write only by service role through API routes).
create table if not exists public.mock_attempts (
  attempt_uid text primary key,
  test_id integer,
  test_slug text,
  user_id uuid,
  user_email text,
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.question_reports (
  id bigserial primary key,
  question_type text not null default 'practice',
  question_id text not null,
  exam_slug text,
  reason text not null,
  details text,
  reporter_uid uuid,
  reporter_email text,
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists idx_attempts_user on public.attempts (user_id, created_at desc);
create index if not exists idx_bookmarks_user on public.bookmarks (user_id, created_at desc);
create index if not exists idx_study_plans_user on public.study_plans (user_id, created_at desc);
create index if not exists idx_notifications_user on public.notifications (user_id, created_at desc);
create index if not exists idx_question_reports_status on public.question_reports (status, created_at desc);
create unique index if not exists idx_bookmarks_unique_item on public.bookmarks (user_id, item_type, item_id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Create a profile on signup. Admin role comes from the admin allowlist.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  new_email text := lower(coalesce(new.email, ''));
  new_name text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
                            nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
                            split_part(new_email, '@', 1), 'Student');
  new_role text := case when exists (select 1 from public.admin_emails a where a.email = new_email)
                        then 'admin' else 'student' end;
begin
  insert into public.profiles (id, display_name, email, photo_url, role)
  values (new.id, left(new_name, 80), left(new_email, 160),
          new.raw_user_meta_data ->> 'avatar_url', new_role)
  on conflict (id) do nothing;

  insert into public.notifications (user_id, title, message, href)
  values (new.id, 'Welcome to Exam Prep India',
          'Select your target exams in My Exams to personalize your dashboard and study planner.',
          '/dashboard/my-exams');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row level security -------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.attempts enable row level security;
alter table public.bookmarks enable row level security;
alter table public.study_plans enable row level security;
alter table public.notifications enable row level security;
alter table public.mock_attempts enable row level security;
alter table public.question_reports enable row level security;
alter table public.admin_emails enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select to authenticated using (id = auth.uid());
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert to authenticated with check (id = auth.uid() and role = 'student');
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

revoke update on public.profiles from authenticated;
grant update (display_name, email, photo_url, selected_exams, target_year, preferred_language, daily_goal_minutes, updated_at)
  on public.profiles to authenticated;
grant select, insert on public.profiles to authenticated;

drop policy if exists "attempts_all_own" on public.attempts;
create policy "attempts_all_own" on public.attempts for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "bookmarks_all_own" on public.bookmarks;
create policy "bookmarks_all_own" on public.bookmarks for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "study_plans_all_own" on public.study_plans;
create policy "study_plans_all_own" on public.study_plans for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications for select to authenticated using (user_id = auth.uid());
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- mock_attempts, question_reports and admin_emails have no public policies:
-- only the service role (server API routes) can read or write them.
grant usage on schema public to anon, authenticated, service_role;
grant select on public.profiles to authenticated;

-- ============================================================
-- Blog CMS articles (admin-managed, public read when published)
-- ============================================================
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  content text not null,
  category text not null default 'Exam Preparation',
  author text not null default 'Admin',
  status text not null default 'draft' check (status in ('draft', 'published')),
  seo_title text,
  seo_description text,
  tags text[] not null default '{}',
  featured_image_url text,
  published_date timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists articles_status_published_idx on public.articles (status, published_date desc);
alter table public.articles enable row level security;
drop policy if exists "Published articles are public" on public.articles;
create policy "Published articles are public" on public.articles
  for select using (status = 'published');
-- Admin create/update/delete goes through server API routes with the service role key.

-- ============================================================
-- SEO metadata overrides for exam pages and blog articles
-- ============================================================
create table if not exists public.seo_overrides (
  path text primary key,
  title text,
  description text,
  updated_at timestamptz not null default now()
);
alter table public.seo_overrides enable row level security;
drop policy if exists "SEO overrides are public read" on public.seo_overrides;
create policy "SEO overrides are public read" on public.seo_overrides
  for select using (true);
-- Writes are restricted to admin API routes (service role).

-- Grants for tables created outside the Supabase dashboard SQL editor defaults
grant usage on schema public to anon, authenticated, service_role;
grant select on public.articles to anon, authenticated;
grant all on public.articles to service_role;
grant select on public.seo_overrides to anon, authenticated;
grant all on public.seo_overrides to service_role;

-- ============================================================
-- Home page announcements (admin-managed, public when active)
-- ============================================================
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text,
  link_url text,
  link_label text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
drop policy if exists "Active announcements are public" on public.announcements;
create policy "Active announcements are public" on public.announcements
  for select using (active = true);
grant select on public.announcements to anon, authenticated;
grant all on public.announcements to service_role;

-- ============================================================
-- Admin-created / CSV-imported custom practice questions
-- ============================================================
create table if not exists public.custom_questions (
  id uuid primary key default gen_random_uuid(),
  exam_slug text not null,
  subject text not null default 'General',
  chapter text not null default 'General',
  topic text not null default 'Core Concept',
  difficulty text not null default 'Moderate' check (difficulty in ('Easy', 'Moderate', 'Hard')),
  question_type text not null default 'mcq',
  language text not null default 'en',
  question text not null,
  options_json text not null default '[]',
  correct_answer integer not null default 0,
  explanation text not null default '',
  marks numeric not null default 2,
  negative_marks numeric not null default 0.5,
  source text not null default 'Admin Added Practice Question',
  year integer,
  created_by text,
  created_at timestamptz not null default now()
);
create index if not exists idx_custom_questions_exam on public.custom_questions (exam_slug, subject, difficulty);
create index if not exists idx_custom_questions_created on public.custom_questions (created_at desc);
alter table public.custom_questions enable row level security;
-- No public policies: only the server API routes (service role) read or write custom questions.
revoke all on public.custom_questions from anon, authenticated;
grant select, insert, update, delete on public.custom_questions to service_role;
