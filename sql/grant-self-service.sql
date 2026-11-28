-- Finance officers, payroll specialists and recruiters are employees too,
-- but their roles never had the employee's self-service permissions: they
-- couldn't clock in, request leave, see their own payslips or claim a
-- reimbursement. This gives those roles, in every company, everything the
-- employee role has. New companies get it from the role defaults.
--
-- It also gives the employee role expenses.create. Filing your own
-- reimbursement used to need expenses.manage, which only managers have,
-- so employees couldn't claim. Now expenses.create files and changes your
-- own claims, before they're decided.
--
-- It only adds rows, and is safe to run again. Custom roles are untouched.
-- People see the change when they next sign in.
--
--   psql "$DATABASE_URL" -f sql/grant-self-service.sql

\set ON_ERROR_STOP on
\pset pager off

BEGIN;

-- The employee role's keys, as in role-permissions/employee.ts.
CREATE TEMP TABLE employee_keys (permission_key text PRIMARY KEY) ON COMMIT DROP;
INSERT INTO employee_keys (permission_key) VALUES
    ('ess.login'),
    ('announcements.read'),
    ('announcements.react'),
    ('announcements.category.read'),
    ('announcements.comment'),
    ('benefits.read'),
    ('benefit_groups.read'),
    ('benefits.enroll'),
    ('attendance.clockin'),
    ('attendance.clockout'),
    ('attendance.read'),
    ('assets.read'),
    ('assets.request.manage'),
    ('assets.request.read'),
    ('assets.report.read'),
    ('assets.report.manage'),
    ('employee_shifts.read'),
    ('shifts.read'),
    ('expenses.create'),
    ('expenses.read'),
    ('expenses.settings'),
    ('leave.balance.read'),
    ('leave.request.create'),
    ('leave.request.read_employee'),
    ('leave.settings'),
    ('holidays.read'),
    ('company.read'),
    ('locations.read'),
    ('department.read'),
    ('org_chart.read'),
    ('job_roles.read'),
    ('employees.read_self'),
    ('leave.types.read'),
    ('payroll.payslips.read_self'),
    ('salary_advance.request'),
    ('salary_advance.read_employee'),
    ('salary_advance.read_one'),
    ('salary_advance.repay'),
    ('salary_advance.history_employee'),
    ('tax.read'),
    ('payroll_settings.read'),
    ('performance.read'),
    ('performance.goals.create'),
    ('performance.goals.edit'),
    ('performance.goals.read'),
    ('performance.reviews.submit_self'),
    ('performance.reviews.submit_peer'),
    ('performance.reviews.read'),
    ('performance.cycles.read');

CREATE TEMP TABLE self_service_grants ON COMMIT DROP AS
SELECT r.role_name, k.permission_key
FROM (VALUES ('finance_officer'), ('payroll_specialist'), ('recruiter')) AS r (role_name)
CROSS JOIN employee_keys k
UNION
SELECT 'employee', 'expenses.create';

-- Adds the keys to the permission catalog if the backend hasn't yet.
INSERT INTO permissions (key)
SELECT DISTINCT g.permission_key
FROM self_service_grants g
WHERE NOT EXISTS (SELECT 1 FROM permissions p WHERE p.key = g.permission_key);

-- What will be added, per role.
SELECT cr.name AS role, count(DISTINCT cr.company_id) AS companies, count(*) AS grants
FROM company_roles cr
JOIN self_service_grants g ON g.role_name = cr.name
JOIN permissions p ON p.key = g.permission_key
WHERE NOT EXISTS (
  SELECT 1 FROM company_role_permissions crp
  WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
)
GROUP BY cr.name
ORDER BY cr.name;

INSERT INTO company_role_permissions (company_role_id, permission_id)
SELECT cr.id, p.id
FROM company_roles cr
JOIN self_service_grants g ON g.role_name = cr.name
JOIN permissions p ON p.key = g.permission_key
WHERE NOT EXISTS (
  SELECT 1 FROM company_role_permissions crp
  WHERE crp.company_role_id = cr.id AND crp.permission_id = p.id
);

COMMIT;
