import { NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import type { AnyPgColumn, PgTable } from 'drizzle-orm/pg-core';

import type { db } from 'src/drizzle/types/drizzle';
import { Permission } from 'src/modules/auth/permissions/permission-keys';

/**
 * Who can reach a person's record: profile, dependents, history,
 * certifications, bank details and pay. Used with
 * PermissionsService.assertEmployeeAccess, which also checks the company.
 *
 * HR needs both keys: recruiters hold `employees.manage` to add people, but
 * can't see anyone's full record.
 */
export const HR_RECORDS: string[] = [
  Permission.EmployeesManage,
  Permission.EmployeesReadFull,
];

/** Your own, or anyone's in the company for HR. */
export const OWN_OR_HR = {
  self: Permission.EmployeesReadSelf as string,
  any: HR_RECORDS,
};

type RecordTable = PgTable & { id: AnyPgColumn; employeeId: AnyPgColumn };

/** Whose record this is, for routes that only have the record's ID. */
export async function employeeIdOfRecord(
  database: db,
  table: RecordTable,
  recordId: string,
): Promise<string> {
  const [row] = await database
    .select({ employeeId: table.employeeId })
    .from(table)
    .where(eq(table.id, recordId))
    .limit(1)
    .execute();
  if (!row) throw new NotFoundException('Record not found.');
  return row.employeeId as string;
}
