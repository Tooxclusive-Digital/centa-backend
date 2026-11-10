-- Adds the employee record that a staff login needs but never got.
--
-- Registering as an HR manager skipped creating one (the role name was
-- misspelled in the code), so login failed with "Employee profile not found"
-- and the person was missing from the employee list. Logins invited from
-- Settings with a non-admin role can have the same gap.
--
-- Covers every login whose role isn't employee, admin or super admin and
-- that has no employee record. Skips anyone whose email is already used by
-- an employee, since emails must be unique.
--
-- Only adds rows. Safe to run again. It prints who it will add, then adds
-- them. To only look, change the last line to ROLLBACK.

BEGIN;

CREATE TEMP TABLE missing_staff ON COMMIT DROP AS
SELECT
  u.id AS user_id,
  u.company_id,
  lower(u.email) AS email,
  coalesce(nullif(trim(u.first_name), ''), split_part(u.email, '@', 1)) AS first_name,
  coalesce(nullif(trim(u.last_name), ''), '') AS last_name,
  to_char(u.created_at, 'YYYY-MM-DD') AS start_date,
  r.name AS role
FROM users u
JOIN company_roles r ON r.id = u.company_role_id
WHERE r.name NOT IN ('employee', 'admin', 'super_admin')
  AND NOT EXISTS (SELECT 1 FROM employees e WHERE e.user_id = u.id)
  AND NOT EXISTS (SELECT 1 FROM employees e WHERE lower(e.email) = lower(u.email));

SELECT email, role, company_id FROM missing_staff ORDER BY email;

INSERT INTO employees
  (company_id, user_id, employee_number, email, first_name, last_name, confirmed, employment_start_date)
SELECT company_id, user_id, 'EMP-TEMP', email, first_name, last_name, true, start_date
FROM missing_staff;

COMMIT;
