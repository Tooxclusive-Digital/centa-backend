import { and, asc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import type { db } from 'src/drizzle/types/drizzle';
import {
  departments,
  employeeFinancials,
  employees,
  jobRoles,
} from 'src/drizzle/schema';
import { decrypt } from 'src/utils/crypto.util';
import type { EmploymentStatus } from './employment-status';

/**
 * What someone's record can be missing, in the order it's shown. Only a name,
 * email and start date are needed to add someone, so the rest is chased here
 * and, for pay, on the payroll page before a run.
 */
export const EMPLOYEE_GAPS = [
  'department',
  'jobRole',
  'salary',
  'payGroup',
  'bankAccount',
  'tin',
  'pensionPin',
  'dateOfBirth',
  'phone',
  'emergencyContact',
] as const;
export type EmployeeGap = (typeof EMPLOYEE_GAPS)[number];

export type PersonGaps = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  employmentStatus: EmploymentStatus;
  employmentStartDate: string;
  department: string | null;
  jobRole: string | null;
  /** Payroll needs a salary record to work out pay, even one of zero. */
  hasSalaryRecord: boolean;
  missing: EmployeeGap[];
};

/** Whether the person has a row in `table` where every column given is filled in. */
const filled = (table: string, columns: string[], also?: SQL) =>
  sql<boolean>`exists (
    select 1 from ${sql.identifier(table)} t
    where t.employee_id = employees.id
    ${sql.join(
      columns.map(
        (column) =>
          sql`and coalesce(t.${sql.identifier(column)}::text, '') <> ''`,
      ),
      sql` `,
    )}
    ${also ?? sql``}
  )`;

/** Whether an encrypted value holds anything: a blank is encrypted too. */
export const hasSecret = (value: string | null | undefined) => {
  if (!value) return false;
  try {
    return !!decrypt(value).trim();
  } catch {
    // Saved before values were encrypted.
    return !!value.trim();
  }
};

/** Everyone in these statuses with what their record is missing, by name. */
export async function findGaps(
  database: db,
  companyId: string,
  statuses: readonly EmploymentStatus[],
): Promise<PersonGaps[]> {
  const rows = await database
    .select({
      id: employees.id,
      firstName: employees.firstName,
      lastName: employees.lastName,
      email: employees.email,
      employmentStatus: employees.employmentStatus,
      employmentStartDate: employees.employmentStartDate,
      department: departments.name,
      jobRole: jobRoles.title,
      payGroupId: employees.payGroupId,
      hasSalaryRecord: filled('employee_compensations', []),
      salary: filled('employee_compensations', [], sql`and t.gross_salary > 0`),
      bankName: employeeFinancials.bankName,
      bankAccountNumber: employeeFinancials.bankAccountNumber,
      tin: employeeFinancials.tin,
      pensionPin: employeeFinancials.pensionPin,
      dateOfBirth: filled('employee_profiles', ['date_of_birth']),
      phone: filled('employee_profiles', ['phone']),
      emergencyContact: filled('employee_profiles', [
        'emergency_contact_name',
        'emergency_contact_phone',
      ]),
    })
    .from(employees)
    .leftJoin(departments, eq(employees.departmentId, departments.id))
    .leftJoin(jobRoles, eq(employees.jobRoleId, jobRoles.id))
    .leftJoin(
      employeeFinancials,
      eq(employeeFinancials.employeeId, employees.id),
    )
    .where(
      and(
        eq(employees.companyId, companyId),
        inArray(employees.employmentStatus, [...statuses]),
      ),
    )
    .orderBy(asc(employees.firstName), asc(employees.lastName))
    .execute();

  return rows.map((row) => {
    const has: Record<EmployeeGap, boolean> = {
      department: !!row.department,
      jobRole: !!row.jobRole,
      salary: row.salary,
      payGroup: !!row.payGroupId,
      bankAccount: hasSecret(row.bankName) && hasSecret(row.bankAccountNumber),
      tin: hasSecret(row.tin),
      pensionPin: hasSecret(row.pensionPin),
      dateOfBirth: row.dateOfBirth,
      phone: row.phone,
      emergencyContact: row.emergencyContact,
    };
    return {
      id: row.id,
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      employmentStatus: row.employmentStatus,
      employmentStartDate: row.employmentStartDate,
      department: row.department,
      jobRole: row.jobRole,
      hasSalaryRecord: row.hasSalaryRecord,
      missing: EMPLOYEE_GAPS.filter((gap) => !has[gap]),
    };
  });
}
