import { EmployeeRolePermissions } from './employee';

const RecruiterOwnPermissions = [
  'ess.login',
  // Jobs
  'jobs.read',
  'jobs.manage',

  // Applications
  'applications.read',
  'applications.manage',

  // Interviews
  'interviews.read',
  'interviews.schedule',
  'interviews.submit_feedback',
  'interviews.manage',

  // Offers
  'offers.read',
  'offers.manage',

  // Read-only on org structure
  'company.read',
  'company.manage',
  'company.summary',
  'company.elements',

  'locations.read',
  'locations.manage',
  'locations.managers',

  'department.read',
  'department.manage',
  'department.hierarchy',

  // Limited employee context (for application matching)
  'employees.read_one',
  'employees.read_self',
  'leave.types.read',
  'employees.manage',
  'employees.assign_manager',

  // Reports (recruitment-related)
  'reports.attendance.read', // optional, remove if not needed

  // Permissions (view-only, optional)
  'roles.read',
];

/**
 * Recruiters are employees too: everything an employee does for themselves
 * (clock in, leave, payslips, reimbursements, tasks and reviews), plus
 * their own job.
 */
export const RecruiterPermissions = [
  ...new Set([...EmployeeRolePermissions, ...RecruiterOwnPermissions]),
];
