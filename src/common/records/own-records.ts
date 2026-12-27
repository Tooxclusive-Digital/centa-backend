import { NotFoundException } from '@nestjs/common';
import { and, eq, inArray, isNull, or, type SQL } from 'drizzle-orm';
import type { PgColumn, PgTable } from 'drizzle-orm/pg-core';

import type { db } from 'src/drizzle/types/drizzle';

type CompanyTable = PgTable & { id: PgColumn; companyId: PgColumn };
type Id = string | null | undefined;

/**
 * Checks that every record named belongs to this company, before it is read,
 * changed or linked to. Blank ids are left out, so optional ones can be passed
 * straight in.
 *
 *   await assertOwn(this.db, employees, dto.employeeId, companyId, 'Employee');
 */
export async function assertOwn(
  db: Pick<db, 'select'>,
  table: CompanyTable,
  ids: Id | Id[],
  companyId: string,
  name: string,
): Promise<void> {
  await assertFound(db, table, ids, eq(table.companyId, companyId), name);
}

/** The same, for lists we also provide entries in: those have no company. */
export async function assertOwnOrShared(
  db: Pick<db, 'select'>,
  table: CompanyTable,
  ids: Id | Id[],
  companyId: string,
  name: string,
): Promise<void> {
  const ours = or(eq(table.companyId, companyId), isNull(table.companyId));
  await assertFound(db, table, ids, ours, name);
}

async function assertFound(
  db: Pick<db, 'select'>,
  table: CompanyTable,
  ids: Id | Id[],
  ours: SQL | undefined,
  name: string,
) {
  const wanted = [...new Set([ids].flat().filter((id): id is string => !!id))];
  if (!wanted.length) return;

  const found = await db
    .select({ id: table.id })
    .from(table as PgTable)
    .where(and(inArray(table.id, wanted), ours))
    .execute();

  if (found.length !== wanted.length) {
    throw new NotFoundException(`${name} not found`);
  }
}
