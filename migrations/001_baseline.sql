create table if not exists baseline_learners (
  phone text primary key,
  name text not null default '',
  class_name text not null default '',
  school text not null default '',
  parent_name text not null default '',
  profile_complete boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists baseline_submissions (
  id text primary key,
  phone text not null references baseline_learners (phone),
  level text not null,
  level_label text not null,
  answers_json text not null,
  answered_count integer not null default 0,
  total integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists baseline_submissions_phone_created_idx
  on baseline_submissions (phone, created_at desc);
