-- Run once, before deploying the backend with the Billing and plan page.
-- Gives the built-in roles in every existing company the billing keys:
-- managers and above can see the plan and billing, and admins can change
-- the billing details. New companies get them from the role defaults.
-- It only adds rows, and is safe to run again. Custom roles are untouched.

BEGIN;

CREATE TEMP TABLE billing_grants (role_name text, permission_key text) ON COMMIT DROP;

INSERT INTO billing_grants (role_name, permission_key) VALUES
  ('super_admin', 'billing.read'),
  ('super_admin', 'billing.manage'),
  ('admin', 'billing.read'),
  ('admin', 'billing.manage'),
  ('hr_manager', 'billing.read'),
  ('manager', 'billing.read');

-- Adds the keys to the permission catalog if the backend hasn't yet.
INSERT INTO permissions (key)
SELECT DISTINCT g.permission_key
FROM billing_grants g
WHERE NOT EXISTS (SELECT 1 FROM permissions p WHERE p.key = g.permission_key);

-- What will be added, per company and role.
SELECT c.name AS company, cr.name AS role,
       string_agg(g.permission_key, ', ' ORDER BY g.permission_key) AS keys
FROM company_roles cr
JOIN companies c ON c.id = cr.company_id
JOIN billing_grants g ON g.role_name = cr.name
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
JOIN billing_grants g ON g.role_name = cr.name
JOIN permissions p ON p.key = g.permission_key
WHERE NOT EXISTS (
  SELECT 1 FROM company_role_permissions crp
  WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
);

COMMIT;
