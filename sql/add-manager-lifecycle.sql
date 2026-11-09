-- Line manager phase 5: probation decisions, timesheet corrections and
-- manager checklist items. Run once BEFORE deploying this backend.
-- It only adds. Safe to run again.

ALTER TYPE checklist_assignee ADD VALUE IF NOT EXISTS 'manager';

BEGIN;

ALTER TABLE termination_checklist_items ADD COLUMN IF NOT EXISTS assignee varchar(20) NOT NULL DEFAULT 'hr';
ALTER TABLE employee_termination_checklist ADD COLUMN IF NOT EXISTS assignee varchar(20) NOT NULL DEFAULT 'hr';

CREATE TABLE IF NOT EXISTS probation_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  probation_end_date date,
  recommendation varchar(10) NOT NULL,
  new_end_date date,
  manager_note text,
  recommended_by uuid REFERENCES users(id) ON DELETE SET NULL,
  recommended_at timestamptz DEFAULT now() NOT NULL,
  status varchar(20) DEFAULT 'awaiting_hr' NOT NULL,
  decided_by uuid REFERENCES users(id) ON DELETE SET NULL,
  decided_at timestamptz,
  decision_note text
);
CREATE INDEX IF NOT EXISTS probation_reviews_company_status_idx ON probation_reviews (company_id, status);
CREATE INDEX IF NOT EXISTS probation_reviews_employee_idx ON probation_reviews (employee_id);

CREATE TABLE IF NOT EXISTS attendance_corrections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  employee_id uuid NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  work_date date NOT NULL,
  attendance_record_id uuid REFERENCES attendance_records(id) ON DELETE SET NULL,
  requested_clock_in timestamptz,
  requested_clock_out timestamptz,
  reason text NOT NULL,
  status varchar(20) DEFAULT 'pending' NOT NULL,
  decided_by uuid REFERENCES users(id) ON DELETE SET NULL,
  decided_at timestamptz,
  decision_note text,
  created_at timestamptz DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS attendance_corrections_company_status_idx ON attendance_corrections (company_id, status);
CREATE INDEX IF NOT EXISTS attendance_corrections_employee_idx ON attendance_corrections (employee_id);

COMMIT;
