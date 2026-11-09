-- Run once, BEFORE deploying the backend with team tasks and task ratings.
-- Listing tasks reads performance_goals.shared_task_id, so without it task pages fail.
-- It only adds columns and tables. Safe to run again.

BEGIN;

ALTER TABLE performance_goals ADD COLUMN IF NOT EXISTS shared_task_id uuid;
CREATE INDEX IF NOT EXISTS idx_goals_shared_task_id ON performance_goals (shared_task_id);

ALTER TABLE performance_assessment_conclusions ADD COLUMN IF NOT EXISTS suggested_score integer;
ALTER TABLE performance_assessment_conclusions ADD COLUMN IF NOT EXISTS score_adjustment_reason text;

CREATE TABLE IF NOT EXISTS performance_task_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  assessment_id uuid NOT NULL REFERENCES performance_assessments(id) ON DELETE CASCADE,
  goal_id uuid NOT NULL REFERENCES performance_goals(id) ON DELETE CASCADE,
  rating integer NOT NULL,
  comment text,
  rated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS performance_task_ratings_assessment_goal_idx ON performance_task_ratings (assessment_id, goal_id);
CREATE INDEX IF NOT EXISTS performance_task_ratings_goal_idx ON performance_task_ratings (goal_id);

CREATE TABLE IF NOT EXISTS performance_shared_task_results (
  shared_task_id uuid PRIMARY KEY NOT NULL,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  rating integer NOT NULL,
  comment text,
  rated_by uuid REFERENCES users(id) ON DELETE SET NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS performance_shared_task_results_company_idx ON performance_shared_task_results (company_id);

COMMIT;
