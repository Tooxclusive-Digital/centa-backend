-- Run once, before deploying the backend with Settings > Integrations.
-- Gives the built-in super admin, admin and HR manager roles in every
-- existing company the integrations keys. New companies get them from the
-- role defaults. It only adds rows, and is safe to run again. Custom roles
-- are untouched.

BEGIN;

CREATE TEMP TABLE integration_grants (role_name text, permission_key text) ON COMMIT DROP;

INSERT INTO integration_grants (role_name, permission_key) VALUES
  ('super_admin', 'integrations.read'),
  ('super_admin', 'integrations.manage'),
  ('admin', 'integrations.read'),
  ('admin', 'integrations.manage'),
  ('hr_manager', 'integrations.read'),
  ('hr_manager', 'integrations.manage');

-- Adds the keys to the permission catalog if the backend hasn't yet.
INSERT INTO permissions (key)
SELECT DISTINCT g.permission_key
FROM integration_grants g
WHERE NOT EXISTS (SELECT 1 FROM permissions p WHERE p.key = g.permission_key);

-- What will be added, per company and role.
SELECT c.name AS company, cr.name AS role,
       string_agg(g.permission_key, ', ' ORDER BY g.permission_key) AS keys
FROM company_roles cr
JOIN companies c ON c.id = cr.company_id
JOIN integration_grants g ON g.role_name = cr.name
JOIN permissions p ON p.key = g.permission_key
WHERE NOT EXISTS (
  SELECT 1 FROM company_role_permissions crp
  WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
)
GROUP BY c.name, cr.name
ORDER BY c.name, cr.name;

INSERT INTO company_role_permissions (company_role_id, permission_id)
SELECT cr.id, p.id
FROM company_roles cr
JOIN integration_grants g ON g.role_name = cr.name
JOIN permissions p ON p.key = g.permission_key
WHERE NOT EXISTS (
  SELECT 1 FROM company_role_permissions crp
  WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
);

COMMIT;
