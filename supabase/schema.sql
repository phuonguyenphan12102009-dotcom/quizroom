create extension if not exists pgcrypto;
create table exams (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text default '',
  category text not null default '',
  listed boolean not null default true,   -- hiện trên trang chủ
  status text not null default 'open' check (status in ('open','closed')),
  time_limit_min int,
  show_explanations boolean not null default true,
  questions jsonb not null default '[]',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create table attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references exams(id) on delete cascade,
  name text not null,
  status text not null default 'in_progress' check (status in ('in_progress','submitted')),
  answers jsonb not null default '{}',   -- {questionId: 'B' | true | {a:true,b:false}}
  result jsonb,                           -- {questionId: 0..1}
  score numeric, correct_count int,
  started_at timestamptz default now(), submitted_at timestamptz
);
create index on attempts(exam_id);
-- Truy cập chỉ qua API phía server (service role); khóa mọi truy cập trực tiếp:
alter table exams enable row level security;
alter table attempts enable row level security;
