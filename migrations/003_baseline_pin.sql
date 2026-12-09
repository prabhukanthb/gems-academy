alter table baseline_learners
  add column pin_hash text;

-- Pre-PIN rows cannot be authenticated safely; clear them so learners re-register with a PIN.
delete from baseline_sessions;
delete from baseline_submissions;
delete from baseline_learners where pin_hash is null;
