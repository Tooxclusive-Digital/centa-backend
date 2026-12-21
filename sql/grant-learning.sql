-- Run once, after the 0046 migration and before deploying the backend with
-- Learn. Gives super admins, admins and HR managers in every existing company
-- the key to run Learn: assign courses, fill in company rules and see who has
-- finished. New companies get it from the role defaults. Taking your own
-- courses needs no key. It only adds rows, and is safe to run again. Custom
-- roles are untouched. It works for people once they next sign in.
--
--   psql "$DATABASE_URL" -f sql/grant-learning.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

CREATE TEMP TABLE learning_grants (role_name text, permission_key text) ON COMMIT DROP;

INSERT INTO learning_grants (role_name, permission_key) VALUES
  ('super_admin', 'learning.manage'),
  ('admin', 'learning.manage'),
  ('hr_manager', 'learning.manage');

-- Adds the key to the permission catalog if the backend hasn't yet.
INSERT INTO permissions (key)
SELECT DISTINCT g.permission_key
FROM learning_grants g
WHERE NOT EXISTS (SELECT 1 FROM permissions p WHERE p.key = g.permission_key);

-- What will be added, per company.
SELECT c.name AS company,
       string_agg(cr.name, ', ' ORDER BY cr.name) AS roles
FROM company_roles cr
JOIN companies c ON c.id = cr.company_id
JOIN learning_grants g ON g.role_name = cr.name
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
JOIN learning_grants g ON g.role_name = cr.name
JOIN permissions p ON p.key = g.permission_key
WHERE NOT EXISTS (
  SELECT 1 FROM company_role_permissions crp
  WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
);

COMMIT;
