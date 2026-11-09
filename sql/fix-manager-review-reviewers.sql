-- Manager reviews used to go to whoever created them (often HR). New ones go to
-- the reviewee's line manager. This moves existing manager reviews that haven't
-- started yet to the right person. Started and finished reviews are left alone.
--
-- Reviewer = the reviewee's manager's login, else the company's default
-- manager (Settings > default manager). Rows with neither are skipped.
--
-- Safe to run again. It prints the planned changes, then applies them.
-- To look without changing anything, change the last line to ROLLBACK.

BEGIN;

CREATE TEMP TABLE review_fix ON COMMIT DROP AS
WITH default_manager AS (
  SELECT cs.company_id, (cs.value #>> '{}') AS employee_id
  FROM company_settings cs
  WHERE cs.key = 'default_manager_id'
),
target AS (
  SELECT
    pa.id AS assessment_id,
    pa.reviewer_id AS old_reviewer_id,
    COALESCE(
      mgr.user_id,
      dm_emp.user_id
    ) AS new_reviewer_id,
    reviewee.first_name || ' ' || reviewee.last_name AS reviewee_name
  FROM performance_assessments pa
  JOIN employees reviewee ON reviewee.id = pa.reviewee_id
  LEFT JOIN employees mgr
    ON mgr.id = reviewee.manager_id
   AND mgr.company_id = pa.company_id
  LEFT JOIN default_manager dm ON dm.company_id = pa.company_id
  LEFT JOIN employees dm_emp
    ON dm_emp.id::text = dm.employee_id
   AND dm_emp.company_id = pa.company_id
   AND dm_emp.id <> reviewee.id
  WHERE pa.type = 'manager'
    AND pa.status = 'not_started'
)
SELECT *
FROM target
WHERE new_reviewer_id IS NOT NULL
  AND new_reviewer_id IS DISTINCT FROM old_reviewer_id;

-- What will change
SELECT
  rf.reviewee_name,
  old_u.email AS current_reviewer,
  new_u.email AS new_reviewer
FROM review_fix rf
LEFT JOIN users old_u ON old_u.id = rf.old_reviewer_id
LEFT JOIN users new_u ON new_u.id = rf.new_reviewer_id
ORDER BY rf.reviewee_name;

UPDATE performance_assessments pa
SET reviewer_id = rf.new_reviewer_id
FROM review_fix rf
WHERE pa.id = rf.assessment_id;

COMMIT;
