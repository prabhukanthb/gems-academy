-- Optional PIN hash column for learners who use PIN sign-in.
-- Do not delete existing learner rows or submissions.
alter table baseline_learners
  add column if not exists pin_hash text;
