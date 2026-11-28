-- Before 10 November the nightly rollover copied recurring tasks again
-- every night, multiplying them each cycle. remove-duplicate-recurring-tasks.sql
-- archived the extra copies, but they are still in the table: 356,127 rows
-- (188 MB) of one task, which every task query for that company reads
-- through. This deletes them.
--
-- A copy is deleted only if all of these hold:
--   - it is archived and recurring
--   - it has no updates, comments, files or rating
--   - no one-to-one agenda item and no other task points at it
--   - another copy of the same task, for the same person and cycle, stays
--     (live copies are kept first)
--
-- It prints how many it will delete, then deletes them. To only look,
-- change COMMIT to ROLLBACK. Safe to run again. It stops at the first
-- error, so nothing after a failure runs.
--
-- Run sql/add-more-indexes.sql first. Deleting a task clears the links
-- that point at it (sub-tasks, one-to-one agenda items), and without an
-- index on those columns each of the 356,127 deletes scans the whole
-- table: hours. This file creates the two indexes itself if they are
-- missing, which briefly blocks writes to tasks.
--
--   psql "$DATABASE_URL" -f sql/remove-archived-task-copies.sql

\set ON_ERROR_STOP on
-- Print results straight out, so the script never stops at a pager.
\pset pager off

BEGIN;

CREATE INDEX IF NOT EXISTS idx_goals_parent_goal_id
  ON performance_goals USING btree (parent_goal_id);
CREATE INDEX IF NOT EXISTS one_on_one_agenda_items_goal_idx
  ON one_on_one_agenda_items USING btree (goal_id);

CREATE TEMP TABLE task_in_use ON COMMIT DROP AS
  SELECT goal_id FROM performance_goal_updates
  UNION SELECT goal_id FROM performance_goal_comments
  UNION SELECT goal_id FROM performance_goal_attachments
  UNION SELECT goal_id FROM performance_task_ratings
  UNION SELECT goal_id FROM one_on_one_agenda_items WHERE goal_id IS NOT NULL
  UNION SELECT parent_goal_id FROM performance_goals WHERE parent_goal_id IS NOT NULL;
CREATE INDEX ON task_in_use (goal_id);

CREATE TEMP TABLE copies_to_delete ON COMMIT DROP AS
WITH ranked AS (
  SELECT
    g.id,
    g.is_archived,
    g.is_recurring,
    u.goal_id IS NOT NULL AS in_use,
    row_number() OVER (
      PARTITION BY g.company_id, g.cycle_id, g.employee_id, g.employee_group_id, g.title
      ORDER BY g.is_archived, (u.goal_id IS NOT NULL) DESC, g.assigned_at, g.id
    ) AS copy_number
  FROM performance_goals g
  LEFT JOIN task_in_use u ON u.goal_id = g.id
)
SELECT id FROM ranked
WHERE copy_number > 1 AND is_archived AND is_recurring AND NOT in_use;

SELECT count(*) AS copies_to_delete FROM copies_to_delete;

DELETE FROM performance_goals g
USING copies_to_delete x
WHERE g.id = x.id;

SELECT count(*) AS tasks_left FROM performance_goals;

COMMIT;

-- Give the space back and refresh the planner's row counts. VACUUM can't
-- run inside a transaction, so it comes after COMMIT. FULL locks the table
-- for a moment; with a handful of rows left that is instant.
VACUUM (FULL, ANALYZE) performance_goals;
