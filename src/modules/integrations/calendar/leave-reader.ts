import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, gte, inArray, isNull, lte, or } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { LEAVER_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { holidays } from 'src/modules/leave/schema/holidays.schema';
import { leaveRequests } from 'src/modules/leave/schema/leave-requests.schema';

export type LeaveSpan = {
  leaveId: string;
  employeeId: string;
  name: string;
  startDate: string;
  endDate: string;
  partialDay: string | null;
};

export type HolidayDay = { id: string; name: string; date: string };

/** Approved leave and public holidays, for Slack posts and calendar feeds. */
@Injectable()
export class LeaveReader {
  constructor(@Inject(DRIZZLE) private readonly db: db) {}

  /**
   * Approved leave overlapping [from, to] (YYYY-MM-DD), for current staff,
   * limited to `employeeIds` unless it's null (everyone).
   */
  async approvedBetween(
    companyId: string,
    from: string,
    to: string,
    employeeIds: Set<string> | null = null,
  ): Promise<LeaveSpan[]> {
    if (employeeIds && employeeIds.size === 0) return [];
    const rows = await this.db
      .select({
        leaveId: leaveRequests.id,
        employeeId: leaveRequests.employeeId,
        firstName: employees.firstName,
        lastName: employees.lastName,
        employmentStatus: employees.employmentStatus,
        startDate: leaveRequests.startDate,
        endDate: leaveRequests.endDate,
        partialDay: leaveRequests.partialDay,
      })
      .from(leaveRequests)
      .innerJoin(employees, eq(employees.id, leaveRequests.employeeId))
      .where(
        and(
          eq(leaveRequests.companyId, companyId),
          eq(leaveRequests.status, 'approved'),
          lte(leaveRequests.startDate, to),
          gte(leaveRequests.endDate, from),
          ...(employeeIds
            ? [inArray(leaveRequests.employeeId, [...employeeIds])]
            : []),
        ),
      )
      .orderBy(asc(leaveRequests.startDate))
      .execute();
    return rows
      .filter(
        (row) =>
          !(LEAVER_EMPLOYMENT_STATUSES as readonly string[]).includes(
            row.employmentStatus ?? '',
          ),
      )
      .map((row) => ({
        leaveId: row.leaveId,
        employeeId: row.employeeId,
        name: `${row.firstName ?? ''} ${row.lastName ?? ''}`.trim(),
        startDate: String(row.startDate),
        endDate: String(row.endDate),
        partialDay:
          row.partialDay && row.partialDay !== 'FULL' ? row.partialDay : null,
      }));
  }

  /** Public holidays and the company's own days off, as the leave calendar shows them. */
  async holidaysBetween(
    companyId: string,
    from: string,
    to: string,
  ): Promise<HolidayDay[]> {
    const rows = await this.db
      .select({
        id: holidays.id,
        name: holidays.name,
        date: holidays.date,
        companyId: holidays.companyId,
        type: holidays.type,
        isWorkingDayOverride: holidays.isWorkingDayOverride,
      })
      .from(holidays)
      .where(
        and(
          or(eq(holidays.companyId, companyId), isNull(holidays.companyId)),
          gte(holidays.date, from),
          lte(holidays.date, to),
        ),
      )
      .orderBy(asc(holidays.date))
      .execute();
    // A company can mark a public holiday as a working day.
    const workingDays = new Set(
      rows
        .filter((r) => r.companyId === companyId && r.isWorkingDayOverride)
        .map((r) => String(r.date)),
    );
    const seen = new Set<string>();
    return rows
      .filter(
        (r) =>
          !r.isWorkingDayOverride &&
          !workingDays.has(String(r.date)) &&
          (r.companyId === companyId || r.type === 'Public Holiday'),
      )
      .filter((r) => {
        const key = `${r.date}:${r.name}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((r) => ({ id: r.id, name: r.name, date: String(r.date) }));
  }
}
