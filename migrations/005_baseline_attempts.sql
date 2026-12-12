-- Exam sittings are tied to a random attempt id, not phone-number login.
create table if not exists baseline_attempts (
  id text primary key,
  name text not null,
  class_name text not null,
  school text not null,
  phone text not null,
  parent_name text not null,
  created_at timestamptz not null default now()
);

alter table baseline_sessions
  add column if not exists attempt_id text;

alter table baseline_submissions
  add column if not exists attempt_id text;

alter table baseline_submissions
  add column if not exists student_json text;
