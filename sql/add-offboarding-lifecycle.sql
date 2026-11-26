-- Offboarding: when people leave, task due dates, and who ticked each task.
--
-- 1. Four new columns, all empty to start with:
--    - termination_checklist_items.due_offset_days: when a checklist task is
--      due, in days from the leaver's last day (empty: on the last day).
--    - employee_termination_checklist.due_offset_days: the same, copied onto
--      each person's tasks.
--    - employee_termination_checklist.completed_by: who ticked the task.
--    - termination_sessions.applied_at: when the person actually left (their
--      status and end date were set). From now on that happens the day after
--      their last day, not when the last task is ticked.
--
-- 2. Offboardings already finished under the old rules made the employee
--    inactive when the last task was ticked. They are marked as applied, so
--    nothing happens to those people again, and they get the end date the
--    old flow never set (headcount and leaver figures read it).
--
-- Safe to run again. Afterwards the drizzle migration 0032 does nothing.
--
--   psql "$DATABASE_URL" -f sql/add-offboarding-lifecycle.sql

BEGIN;

ALTER TABLE termination_checklist_items ADD COLUMN IF NOT EXISTS due_offset_days integer;
ALTER TABLE employee_termination_checklist ADD COLUMN IF NOT EXISTS due_offset_days integer;
ALTER TABLE employee_termination_checklist ADD COLUMN IF NOT EXISTS completed_by uuid;
ALTER TABLE termination_sessions ADD COLUMN IF NOT EXISTS applied_at timestamp;

DO $$ BEGIN
  ALTER TABLE employee_termination_checklist
    ADD CONSTRAINT employee_termination_checklist_completed_by_users_id_fk
    FOREIGN KEY (completed_by) REFERENCES public.users(id) ON DELETE SET NULL;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

UPDATE employees e
SET employment_end_date = left(ts.termination_date, 10)::date
FROM termination_sessions ts
WHERE ts.employee_id = e.id
  AND ts.status = 'completed'
  AND ts.applied_at IS NULL
  AND ts.termination_date ~ '^\d{4}-\d{2}-\d{2}'
  AND e.employment_status = 'inactive'
  AND e.employment_end_date IS NULL;

UPDATE termination_sessions
SET applied_at = coalesce(completed_at, now())
WHERE status = 'completed' AND applied_at IS NULL;

COMMIT;
