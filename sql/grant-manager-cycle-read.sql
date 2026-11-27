-- Lets the built-in manager role in every company see review cycles.
-- Without performance.cycles.read, the Appraisals page fails with "Error
-- loading cycles" for managers, and so do starting a review and the task
-- form's cycle list. New companies get it from the role defaults.
-- It only adds rows, and is safe to run again. Custom roles are untouched.
-- Run it with the pager off, so the preview doesn't stop the script:
--   psql "$DATABASE_URL" -P pager=off -v ON_ERROR_STOP=1 -f sql/grant-manager-cycle-read.sql

BEGIN;

-- What will be added.
SELECT c.name AS company, cr.name AS role
FROM company_roles cr
JOIN companies c ON c.id = cr.company_id
JOIN permissions p ON p.key = 'performance.cycles.read'
WHERE cr.name = 'manager'
  AND NOT EXISTS (
    SELECT 1 FROM company_role_permissions crp
    WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
  )
ORDER BY c.name;

INSERT INTO company_role_permissions (company_role_id, permission_id)
SELECT cr.id, p.id
FROM company_roles cr
JOIN permissions p ON p.key = 'performance.cycles.read'
WHERE cr.name = 'manager'
  AND NOT EXISTS (
    SELECT 1 FROM company_role_permissions crp
    WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
  );

COMMIT;
