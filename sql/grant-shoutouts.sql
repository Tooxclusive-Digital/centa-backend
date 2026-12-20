-- Run once, after the 0043 migration and before deploying the backend with
-- shoutouts. Gives every built-in role in every existing company the key to
-- thank a colleague in the feed. New companies get it from the role
-- defaults. It only adds rows, and is safe to run again. Custom roles are
-- untouched. People can give shoutouts once they next sign in.
--
--   psql "$DATABASE_URL" -f sql/grant-shoutouts.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

CREATE TEMP TABLE shoutout_grants (role_name text, permission_key text) ON COMMIT DROP;

INSERT INTO shoutout_grants (role_name, permission_key) VALUES
  ('super_admin', 'announcements.shoutout'),
  ('admin', 'announcements.shoutout'),
  ('hr_manager', 'announcements.shoutout'),
  ('manager', 'announcements.shoutout'),
  ('employee', 'announcements.shoutout'),
  ('finance_officer', 'announcements.shoutout'),
  ('payroll_specialist', 'announcements.shoutout'),
  ('recruiter', 'announcements.shoutout');

-- Adds the key to the permission catalog if the backend hasn't yet.
INSERT INTO permissions (key)
SELECT DISTINCT g.permission_key
FROM shoutout_grants g
WHERE NOT EXISTS (SELECT 1 FROM permissions p WHERE p.key = g.permission_key);

-- What will be added, per company.
SELECT c.name AS company,
       string_agg(cr.name, ', ' ORDER BY cr.name) AS roles
FROM company_roles cr
JOIN companies c ON c.id = cr.company_id
JOIN shoutout_grants g ON g.role_name = cr.name
JOIN permissions p ON p.key = g.permission_key
WHERE NOT EXISTS (
  SELECT 1 FROM company_role_permissions crp
  WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
)
GROUP BY c.name
ORDER BY c.name;

INSERT INTO company_role_permissions (company_role_id, permission_id)
SELECT cr.id, p.id
FROM company_roles cr
JOIN shoutout_grants g ON g.role_name = cr.name
JOIN permissions p ON p.key = g.permission_key
WHERE NOT EXISTS (
  SELECT 1 FROM company_role_permissions crp
  WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
);

COMMIT;
