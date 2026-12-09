create table if not exists baseline_sessions (
  token text primary key,
  phone text not null references baseline_learners (phone),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists baseline_sessions_phone_idx
  on baseline_sessions (phone);

create index if not exists baseline_sessions_expires_idx
  on baseline_sessions (expires_at);
