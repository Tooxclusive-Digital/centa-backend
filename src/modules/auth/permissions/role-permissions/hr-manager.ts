import { AnnouncementPermissions } from '../permission-keys/announcements';
import { AssetPermissions } from '../permission-keys/assets';
import { AttendancePermissions } from '../permission-keys/attendance';
import { AuditPermissions } from '../permission-keys/audit';
import { BenefitPermissions } from '../permission-keys/benefits';
import { CompanyPermissions } from '../permission-keys/company';
import { DepartmentPermissions } from '../permission-keys/departments';
import { EmployeePermissions } from '../permission-keys/employees';
import { ExpensePermissions } from '../permission-keys/expenses';
import { JobRolePermissions } from '../permission-keys/job_roles';
import { LearningPermissions } from '../permission-keys/learning';
import { LeavePermissions } from '../permission-keys/leave';
import { LocationPermissions } from '../permission-keys/locations';
import { OrgChartPermissions } from '../permission-keys/org_chart';
import { PayrollPermissions } from '../permission-keys/payroll';
import { PermissionManagementPermissions } from '../permission-keys/permission_management';
import { RecruitPermissions } from '../permission-keys/recruit';
import { SalaryAdvancePermissions } from '../permission-keys/salary_advance';
import { ShiftPermissions } from '../permission-keys/shifts';
import { TaxPermissions } from '../permission-keys/tax';
import { PerformancePermissions } from '../permission-keys/performance';

export const HrManagerPermissions = [
  // Access
  'ess.login',
  'dashboard.login',

  ...PerformancePermissions,
  ...RecruitPermissions,
  ...AnnouncementPermissions,
  ...AssetPermissions,
  ...AuditPermissions,
  ...BenefitPermissions,
  ...AttendancePermissions,
  ...ShiftPermissions,
  ...ExpensePermissions,
  ...LearningPermissions,
  ...LeavePermissions,
  ...CompanyPermissions,
  // Sees the plan and billing; admins change the billing details.
  'billing.read',
  // Connects Slack and sets up calendars for the company.
  'integrations.read',
  'integrations.manage',
  ...LocationPermissions,
  ...DepartmentPermissions,
  ...OrgChartPermissions,
  ...JobRolePermissions,
  ...EmployeePermissions,
  ...PayrollPermissions,
  ...SalaryAdvancePermissions,
  ...TaxPermissions,
  ...PermissionManagementPermissions,
];
