import { employeeStatus } from './schema/employee.schema';

export type EmploymentStatus = (typeof employeeStatus.enumValues)[number];

/** Still employed: on the staff list, paid, and able to sign in. */
export const CURRENT_EMPLOYMENT_STATUSES = [
  'active',
  'probation',
  'on_leave',
] as const satisfies readonly EmploymentStatus[];

/** Has left the company. Their sign-in stops working. */
export const LEAVER_EMPLOYMENT_STATUSES = [
  'resigned',
  'terminated',
  'inactive',
] as const satisfies readonly EmploymentStatus[];

export const isLeaver = (status: string | null | undefined) =>
  (LEAVER_EMPLOYMENT_STATUSES as readonly string[]).includes(status ?? '');

/** Which people a staff list or export shows. */
export type EmployeeListScope = 'current' | 'former' | 'all';

export const parseListScope = (value: unknown): EmployeeListScope =>
  value === 'former' || value === 'all' ? value : 'current';

export const statusesFor = (scope: EmployeeListScope): EmploymentStatus[] =>
  scope === 'current'
    ? [...CURRENT_EMPLOYMENT_STATUSES]
    : scope === 'former'
      ? [...LEAVER_EMPLOYMENT_STATUSES]
      : [...CURRENT_EMPLOYMENT_STATUSES, ...LEAVER_EMPLOYMENT_STATUSES];

/** Expected at work: who attendance counts and approvals can go to. */
export const AT_WORK_EMPLOYMENT_STATUSES = [
  'active',
  'probation',
] as const satisfies readonly EmploymentStatus[];
