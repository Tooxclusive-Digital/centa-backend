-- Run once, BEFORE deploying the backend with the approvals inbox.
-- Every approval checks this table for stand-ins, so without it approvals fail.
-- Safe to run again.

BEGIN;

CREATE TABLE IF NOT EXISTS approval_delegations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  from_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  starts_on date NOT NULL,
  ends_on date NOT NULL,
  note text,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  revoked_at timestamptz
);

CREATE INDEX IF NOT EXISTS approval_delegations_company_idx ON approval_delegations (company_id);
CREATE INDEX IF NOT EXISTS approval_delegations_from_idx ON approval_delegations (from_user_id);
CREATE INDEX IF NOT EXISTS approval_delegations_to_idx ON approval_delegations (to_user_id);

COMMIT;
