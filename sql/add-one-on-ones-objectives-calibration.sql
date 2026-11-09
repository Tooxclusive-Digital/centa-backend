-- Line manager phase 6: one-to-ones, objectives and calibration.
-- Run once BEFORE deploying this backend: task lists read the new column,
-- so they fail without it. It only adds. Safe to run again.

BEGIN;

CREATE TABLE IF NOT EXISTS performance_objectives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  cycle_id uuid NOT NULL REFERENCES performance_cycles(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES performance_objectives(id) ON DELETE SET NULL,
  level varchar(10) NOT NULL,
  title text NOT NULL,
  description text,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  is_archived boolean DEFAULT false NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS performance_objectives_company_cycle_idx ON performance_objectives (company_id, cycle_id);
CREATE INDEX IF NOT EXISTS performance_objectives_parent_idx ON performance_objectives (parent_id);

ALTER TABLE performance_goals ADD COLUMN IF NOT EXISTS objective_id uuid REFERENCES performance_objectives(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_goals_objective_id ON performance_goals (objective_id);

ALTER TABLE performance_assessment_conclusions
  ADD COLUMN IF NOT EXISTS calibrated_from integer,
  ADD COLUMN IF NOT EXISTS calibrated_by uuid,
  ADD COLUMN IF NOT EXISTS calibrated_at timestamp,
  ADD COLUMN IF NOT EXISTS calibration_reason text;

ALTER TABLE performance_assessments ADD COLUMN IF NOT EXISTS source_appraisal_id uuid;
CREATE UNIQUE INDEX IF NOT EXISTS performance_assessments_source_appraisal_idx ON performance_assessments (source_appraisal_id);

CREATE TABLE IF NOT EXISTS one_on_ones (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  manager_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  report_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  scheduled_for timestamptz NOT NULL,
  status varchar(20) DEFAULT 'scheduled' NOT NULL,
  shared_notes text,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  completed_at timestamptz
);
CREATE INDEX IF NOT EXISTS one_on_ones_manager_idx ON one_on_ones (manager_id);
CREATE INDEX IF NOT EXISTS one_on_ones_report_idx ON one_on_ones (report_id);
CREATE INDEX IF NOT EXISTS one_on_ones_company_idx ON one_on_ones (company_id);

CREATE TABLE IF NOT EXISTS one_on_one_agenda_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  one_on_one_id uuid NOT NULL REFERENCES one_on_ones(id) ON DELETE CASCADE,
  body text NOT NULL,
  added_by uuid REFERENCES users(id) ON DELETE SET NULL,
  is_done boolean DEFAULT false NOT NULL,
  goal_id uuid REFERENCES performance_goals(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS one_on_one_agenda_items_meeting_idx ON one_on_one_agenda_items (one_on_one_id);

CREATE TABLE IF NOT EXISTS one_on_one_private_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  one_on_one_id uuid NOT NULL REFERENCES one_on_ones(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS one_on_one_private_notes_author_idx ON one_on_one_private_notes (one_on_one_id, author_id);

COMMIT;
