import { and, gte, isNull, lt, lte, or, sql, type SQL } from 'drizzle-orm';

import { attendanceRecords } from '../schema/attendance-records.schema';
import { addDaysKey, zonedTimeOn } from './attendance-days';

/** Clock-ins that count on the days from one yyyy-MM-dd to another, inclusive. */
export function workedBetween(fromKey: string, toKey: string, tz: string): SQL {
  const { clockIn, workDate } = attendanceRecords;
  const start = zonedTimeOn(fromKey, '00:00', tz);
  const end = zonedTimeOn(addDaysKey(toKey, 1), '00:00', tz);
  // Someone late for a night shift clocks in the day after it.
  const latest = zonedTimeOn(addDaysKey(toKey, 2), '00:00', tz);
  return and(
    gte(clockIn, start),
    lt(clockIn, latest),
    or(
      and(isNull(workDate), lt(clockIn, end)),
      and(gte(workDate, fromKey), lte(workDate, toKey)),
    ),
  )!;
}

/** The day a clock-in counts on, in SQL. */
export const workDaySql = (tz: string) =>
  sql<string>`coalesce(${attendanceRecords.workDate}, (${attendanceRecords.clockIn} at time zone 'UTC' at time zone ${tz})::date)`;
