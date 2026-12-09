create table if not exists baseline_auth_throttle (
  throttle_key text primary key,
  fail_count integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
