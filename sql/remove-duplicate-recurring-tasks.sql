-- The nightly rollover used to copy recurring tasks again every night, so
-- each new cycle multiplied them. This archives the extra copies.
--
-- Within one cycle, for each person and task title, it keeps one copy: one
-- that has progress, comments, files or a rating if there is one, else the
-- earliest. Copies with any activity are never touched.
--
-- It archives, it doesn't delete. Safe to run again.
-- It prints what it will change, then applies it. To only look, change the
-- last line to ROLLBACK.

BEGIN;

CREATE TEMP TABLE task_activity ON COMMIT DROP AS
  SELECT goal_id FROM performance_goal_updates
  UNION SELECT goal_id FROM performance_goal_comments
  UNION SELECT goal_id FROM performance_goal_attachments
  UNION SELECT goal_id FROM performance_task_ratings;
CREATE INDEX ON task_activity (goal_id);

CREATE TEMP TABLE extra_copies ON COMMIT DROP AS
WITH ranked AS (
  SELECT
    g.id,
    g.company_id,
    g.title,
    a.goal_id IS NOT NULL AS has_activity,
    row_number() OVER (
      PARTITION BY g.company_id, g.cycle_id, g.employee_id, g.title
      ORDER BY (a.goal_id IS NOT NULL) DESC, g.assigned_at, g.id
    ) AS copy_number
  FROM performance_goals g
  LEFT JOIN task_activity a ON a.goal_id = g.id
  WHERE g.is_recurring AND NOT g.is_archived AND g.employee_id IS NOT NULL
)
SELECT id, company_id, title FROM ranked WHERE copy_number > 1 AND NOT has_activity;

SELECT count(*) AS copies_to_archive FROM extra_copies;

SELECT title, count(*) AS copies
FROM extra_copies
GROUP BY title
ORDER BY copies DESC
LIMIT 20;

UPDATE performance_goals g
SET is_archived = true, status = 'archived', updated_at = now()
FROM extra_copies x
WHERE g.id = x.id;

COMMIT;
