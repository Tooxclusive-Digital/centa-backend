-- Copies old Appraisals into Reviews, so history lives in one place.
-- Run AFTER add-one-on-ones-objectives-calibration.sql.
--
-- It only adds rows. The old performance_appraisal* tables are not touched,
-- so nothing is lost and competency-level detail stays where it was.
-- Safe to run again: anything already copied is skipped.
--
-- Copied: appraisals someone actually worked on. Empty ones the old daily job
-- created are left behind. Skipped too: anyone with no manager login, or whose
-- review for that cycle already exists.
--
-- It prints what it will do, then applies it. To only look, change the last
-- line to ROLLBACK.

BEGIN;

CREATE TEMP TABLE appraisal_copy ON COMMIT DROP AS
SELECT
  a.id AS appraisal_id,
  a.company_id,
  ac.name AS cycle_name,
  ac.start_date::date AS start_date,
  ac.end_date::date AS end_date,
  e.id AS reviewee_id,
  mgr.user_id AS reviewer_id,
  a.finalized,
  a.submitted_by_manager,
  a.final_score,
  a.promotion_recommendation,
  a.final_note,
  (
    SELECT t.id FROM performance_review_templates t
    WHERE t.company_id = a.company_id
    ORDER BY t.is_default DESC, t.created_at
    LIMIT 1
  ) AS template_id
FROM performance_appraisals a
JOIN performance_appraisal_cycles ac ON ac.id = a.cycle_id
JOIN employees e ON e.id = a.employee_id AND e.company_id = a.company_id
LEFT JOIN employees mgr ON mgr.id = a.manager_id AND mgr.company_id = a.company_id
WHERE a.company_id IS NOT NULL
  AND (
    a.finalized
    OR a.submitted_by_manager
    OR a.submitted_by_employee
    OR a.final_score IS NOT NULL
    OR EXISTS (
      SELECT 1 FROM performance_appraisal_entries x
      WHERE x.appraisal_id = a.id
        AND (x.manager_level_id IS NOT NULL OR x.employee_level_id IS NOT NULL)
    )
  )
  AND NOT EXISTS (
    SELECT 1 FROM performance_assessments done WHERE done.source_appraisal_id = a.id
  );

SELECT
  count(*) AS worked_on_and_not_yet_copied,
  count(*) FILTER (WHERE reviewer_id IS NULL) AS skipped_no_manager_login,
  count(*) FILTER (WHERE template_id IS NULL) AS skipped_no_template
FROM appraisal_copy;

DELETE FROM appraisal_copy WHERE reviewer_id IS NULL OR template_id IS NULL;

INSERT INTO performance_cycles (company_id, name, start_date, end_date, status, is_auto_generated)
SELECT DISTINCT c.company_id, c.cycle_name, c.start_date, c.end_date, 'closed', false
FROM appraisal_copy c
WHERE NOT EXISTS (
  SELECT 1 FROM performance_cycles pc
  WHERE pc.company_id = c.company_id
    AND pc.start_date = c.start_date
    AND pc.end_date = c.end_date
);

CREATE TEMP TABLE copied ON COMMIT DROP AS
WITH cycle_of AS (
  SELECT DISTINCT ON (company_id, start_date, end_date) id, company_id, start_date, end_date
  FROM performance_cycles
  ORDER BY company_id, start_date, end_date, created_at
),
inserted AS (
  INSERT INTO performance_assessments
    (company_id, cycle_id, template_id, reviewer_id, reviewee_id, type, status, source_appraisal_id)
  SELECT
    c.company_id, co.id, c.template_id, c.reviewer_id, c.reviewee_id, 'manager',
    CASE WHEN c.finalized THEN 'submitted' ELSE 'in_progress' END,
    c.appraisal_id
  FROM appraisal_copy c
  JOIN cycle_of co
    ON co.company_id = c.company_id AND co.start_date = c.start_date AND co.end_date = c.end_date
  WHERE NOT EXISTS (
    SELECT 1 FROM performance_assessments pa
    WHERE pa.cycle_id = co.id AND pa.reviewee_id = c.reviewee_id AND pa.type = 'manager'
  )
  RETURNING id, source_appraisal_id
)
SELECT * FROM inserted;

INSERT INTO performance_assessment_conclusions
  (assessment_id, summary, final_score, promotion_recommendation, review_status)
SELECT
  x.id, c.final_note, c.final_score, c.promotion_recommendation,
  (CASE WHEN c.finalized THEN 'approved' ELSE 'draft' END)::conclusion_review_status
FROM copied x
JOIN appraisal_copy c ON c.appraisal_id = x.source_appraisal_id
WHERE c.finalized OR c.final_score IS NOT NULL OR c.final_note IS NOT NULL;

SELECT count(*) AS reviews_created FROM copied;

COMMIT;
