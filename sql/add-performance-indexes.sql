-- Indexes for lookups that scanned whole tables. Pages that list tasks,
-- reviews, feedback and year-to-date pay get slower as those tables grow
-- without them; this matters most for task updates.
--
-- Builds each index without blocking writes (CONCURRENTLY), so it is safe
-- while people use the app. That also means it can't run inside a
-- transaction: run the file as is, not wrapped in BEGIN/COMMIT.
--
-- Safe to run again. Afterwards the drizzle migration 0031 does nothing.
--
--   psql "$DATABASE_URL" -f sql/add-performance-indexes.sql

-- Each task's latest update (task lists, reviews, My team).
CREATE INDEX CONCURRENTLY IF NOT EXISTS performance_goal_updates_goal_idx
  ON performance_goal_updates USING btree (goal_id, created_at);

-- Reviews by the person reviewed, and by the reviewer.
CREATE INDEX CONCURRENTLY IF NOT EXISTS performance_assessments_reviewee_idx
  ON performance_assessments USING btree (reviewee_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS performance_assessments_reviewer_idx
  ON performance_assessments USING btree (reviewer_id);

-- A company's feedback, and its year-to-date pay.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_feedback_company_id
  ON performance_feedback USING btree (company_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_company_id_ytd_payroll
  ON payroll_ytd USING btree (company_id);

-- A failed CONCURRENTLY build leaves an INVALID index behind. This lists
-- any; drop and re-run if it shows a row.
SELECT indexrelid::regclass AS invalid_index
FROM pg_index
WHERE NOT indisvalid
  AND indexrelid::regclass::text IN (
    'performance_goal_updates_goal_idx',
    'performance_assessments_reviewee_idx',
    'performance_assessments_reviewer_idx',
    'idx_feedback_company_id',
    'idx_company_id_ytd_payroll'
  );
