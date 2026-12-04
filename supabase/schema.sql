-- Roba Alarabiya (رُبى العربية) — Persistent Learning, Student Error Radar & AI Self-Improvement Schema
-- Paste & run this once inside Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor)

create table if not exists learner_profiles (
  anon_id text primary key,
  level text default 'A1',
  age_group text default 'adults',
  track text default 'general',
  words_count integer default 0,
  games_count integer default 0,
  streak_days integer default 0,
  weak_categories jsonb default '{}'::jsonb,
  updated_at timestamptz default now()
);

create table if not exists student_errors (
  id bigserial primary key,
  anon_id text not null,
  category text not null,          -- tashkeel | pronunciation | vocab | grammar | spelling | syntax | reading | writing
  source_game text default '',     -- tashkeel_game | speech_mic | placement_test | sentence_game | skills_reading | writing_review
  level text default 'A1',
  prompt_text text default '',
  expected_answer text default '',
  student_answer text default '',
  severity smallint default 1,
  resolved boolean default false,
  created_at timestamptz default now()
);
create index if not exists idx_student_errors_anon_resolved on student_errors (anon_id, resolved, created_at desc);
create index if not exists idx_student_errors_cat on student_errors (category, resolved);

create table if not exists ai_interactions (
  id bigserial primary key,
  anon_id text default '',
  mode text not null,              -- chat | content | full_lesson | exercises | skill_task | writing | speaking_eval | remedial
  topic text default '',
  level text default 'A1',
  program text default 'general',
  request_payload jsonb default '{}'::jsonb,
  ai_response jsonb default '{}'::jsonb,
  rating smallint default 0,       -- 1 = 👍 helpful, -1 = 👎 needs work, 0 = unrated
  teacher_edited boolean default false,
  created_at timestamptz default now()
);
create index if not exists idx_ai_interactions_rating on ai_interactions (mode, level, rating desc, created_at desc);

create table if not exists teacher_corrections (
  id bigserial primary key,
  interaction_id bigint references ai_interactions(id) on delete set null,
  topic text default '',
  level text default 'A1',
  age_group text default '',
  goal text default '',
  original_json jsonb default '{}'::jsonb,
  corrected_json jsonb not null,
  teacher_notes text default '',
  approved boolean default true,
  created_at timestamptz default now()
);
create index if not exists idx_teacher_corrections_lookup on teacher_corrections (approved, level, created_at desc);

create table if not exists remedial_plans (
  id bigserial primary key,
  anon_id text not null,
  level text default 'A1',
  focus_categories jsonb default '[]'::jsonb,
  plan_json jsonb not null,
  created_at timestamptz default now()
);
create index if not exists idx_remedial_plans_anon on remedial_plans (anon_id, created_at desc);
