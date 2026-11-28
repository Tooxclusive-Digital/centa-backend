-- Deletes LSA Group's "Last Week of Nov" review cycle (26 to 30 November
-- 2026) and everything in it, so the company starts clean on 1 December
-- with DEC-2026.
--
-- What goes, as counted on 28 November:
--   - 30 reviews, none started (no answers, comments or conclusions)
--   - 3 tasks, with 6 progress updates and 3 check-in schedules
--   - 1 objective
--   - 3 "task due" reminder records for those tasks
-- Deleting the cycle takes the reviews, tasks and objectives with it, and
-- everything attached to them (the database cascades).
--
-- What stays: one-to-ones and feedback (they aren't part of a cycle), the
-- DEC-2026 cycle, and the audit logs.
--
-- It stops unless the cycle is still LSA Group's "Last Week of Nov". It
-- prints what it will delete, deletes it, then shows what's left. To only
-- look, change COMMIT to ROLLBACK. Safe to run again: the second time it
-- finds nothing and stops.
--
--   psql "$DATABASE_URL" -f sql/delete-lsa-last-week-of-nov.sql

\set ON_ERROR_STOP on
-- Print results straight out, so the script never stops at a pager.
\pset pager off

BEGIN;

-- The cycle, checked by ID, company and name.
CREATE TEMP TABLE doomed_cycle ON COMMIT DROP AS
SELECT c.id, c.company_id
FROM performance_cycles c
JOIN companies co ON co.id = c.company_id
WHERE c.id = '07d20476-1571-4290-a3be-93b6c2abcd0d'
  AND co.name = 'LSA Group'
  AND c.name = 'Last Week of Nov';

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM doomed_cycle) THEN
    RAISE EXCEPTION 'LSA Group''s "Last Week of Nov" cycle was not found. Nothing was deleted.';
  END IF;
END $$;

-- Everything that belongs to it.
CREATE TEMP TABLE doomed ON COMMIT DROP AS
  SELECT id, 'review' AS kind FROM performance_assessments WHERE cycle_id IN (SELECT id FROM doomed_cycle)
  UNION ALL SELECT id, 'task' FROM performance_goals WHERE cycle_id IN (SELECT id FROM doomed_cycle)
  UNION ALL SELECT id, 'objective' FROM performance_objectives WHERE cycle_id IN (SELECT id FROM doomed_cycle)
  UNION ALL SELECT id, 'cycle' FROM doomed_cycle;

SELECT 'reviews' AS what, count(*) FROM doomed WHERE kind = 'review'
UNION ALL SELECT 'review answers', count(*) FROM performance_assessment_responses WHERE assessment_id IN (SELECT id FROM doomed WHERE kind = 'review')
UNION ALL SELECT 'review section comments', count(*) FROM performance_assessment_section_comments WHERE assessment_id IN (SELECT id FROM doomed WHERE kind = 'review')
UNION ALL SELECT 'review conclusions', count(*) FROM performance_assessment_conclusions WHERE assessment_id IN (SELECT id FROM doomed WHERE kind = 'review')
UNION ALL SELECT 'review self summaries', count(*) FROM performance_assessment_self_summaries WHERE assessment_id IN (SELECT id FROM doomed WHERE kind = 'review')
UNION ALL SELECT 'task ratings', count(*) FROM performance_task_ratings WHERE assessment_id IN (SELECT id FROM doomed WHERE kind = 'review') OR goal_id IN (SELECT id FROM doomed WHERE kind = 'task')
UNION ALL SELECT 'tasks', count(*) FROM doomed WHERE kind = 'task'
UNION ALL SELECT 'task updates', count(*) FROM performance_goal_updates WHERE goal_id IN (SELECT id FROM doomed WHERE kind = 'task')
UNION ALL SELECT 'task comments', count(*) FROM performance_goal_comments WHERE goal_id IN (SELECT id FROM doomed WHERE kind = 'task')
UNION ALL SELECT 'task files', count(*) FROM performance_goal_attachments WHERE goal_id IN (SELECT id FROM doomed WHERE kind = 'task')
UNION ALL SELECT 'task check-in schedules', count(*) FROM performance_goal_checkin_schedules WHERE goal_id IN (SELECT id FROM doomed WHERE kind = 'task')
UNION ALL SELECT 'objectives', count(*) FROM doomed WHERE kind = 'objective'
UNION ALL SELECT 'reminder records', count(*) FROM notification_events WHERE entity_id IN (SELECT id FROM doomed);

-- Reminder records point at these rows without a foreign key, so they go
-- by hand. The cycle then takes the rest with it.
DELETE FROM notification_events WHERE entity_id IN (SELECT id FROM doomed);
DELETE FROM performance_cycles WHERE id IN (SELECT id FROM doomed_cycle);

-- Nothing of it should be left, and DEC-2026 should be untouched.
SELECT
  (SELECT count(*) FROM performance_assessments WHERE id IN (SELECT id FROM doomed)) AS reviews_left,
  (SELECT count(*) FROM performance_goals WHERE id IN (SELECT id FROM doomed)) AS tasks_left,
  (SELECT count(*) FROM performance_objectives WHERE id IN (SELECT id FROM doomed)) AS objectives_left;

SELECT c.name, c.start_date, c.end_date, c.status
FROM performance_cycles c
WHERE c.company_id IN (SELECT company_id FROM doomed_cycle)
ORDER BY c.start_date;

COMMIT;
