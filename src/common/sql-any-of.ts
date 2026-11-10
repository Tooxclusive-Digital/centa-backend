import { sql, type AnyColumn, type SQL } from 'drizzle-orm';

/**
 * Like `inArray`, but sends the IDs as one array parameter. `inArray` binds
 * each ID separately, which fails on lists of around 100,000 or more.
 */
export const anyOf = (column: AnyColumn, ids: string[]): SQL =>
  ids.length ? sql`${column} = ANY(${sql.param(ids)}::uuid[])` : sql`false`;
