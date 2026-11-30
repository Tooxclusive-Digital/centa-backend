import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { and, eq, gte } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import {
  addDays,
  isoDate,
} from 'src/modules/integrations/calendar/calendar-time';
import { CalendarSyncService } from 'src/modules/integrations/calendar/calendar-sync.service';
import type {
  CalendarEntry,
  CalendarSource,
} from 'src/modules/integrations/calendar/calendar.types';
import { DEFAULT_TIME_ZONE } from 'src/modules/integrations/integration-keys';

import { leaveRequests } from '../schema/leave-requests.schema';

const longDate = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));

/**
 * Approved leave as "Out of office" on the employee's own calendar, which
 * declines meetings in that time where the calendar supports it. Written
 * through their connected calendar, or the company's Google Workspace.
 */
@Injectable()
export class LeaveCalendarSource implements CalendarSource, OnModuleInit {
  readonly kind = 'leave' as const;
  readonly feature = 'leave' as const;

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly config: ConfigService,
    private readonly calendar: CalendarSyncService,
  ) {}

  onModuleInit() {
    this.calendar.register(this);
  }

  async entries(id: string): Promise<CalendarEntry[]> {
    const [row] = await this.db
      .select({
        request: leaveRequests,
        userId: employees.userId,
      })
      .from(leaveRequests)
      .innerJoin(employees, eq(employees.id, leaveRequests.employeeId))
      .where(eq(leaveRequests.id, id))
      .limit(1)
      .execute();
    if (!row || row.request.status !== 'approved' || !row.userId) return [];

    const startDate = isoDate(row.request.startDate);
    const endDate = isoDate(row.request.endDate);
    const partOfDay =
      startDate === endDate &&
      (row.request.partialDay === 'AM' || row.request.partialDay === 'PM')
        ? row.request.partialDay
        : null;
    const back = longDate(addDays(endDate, 1));
    const portal = this.config.get<string>('EMPLOYEE_PORTAL_URL');
    return [
      {
        ownerUserId: row.userId,
        companyId: row.request.companyId,
        title: 'Out of office',
        description: `On leave, back ${back}.`,
        timeZone: DEFAULT_TIME_ZONE,
        allDay: { startDate, endDate },
        attendees: [],
        conference: false,
        outOfOffice: {
          message: partOfDay
            ? `I'm out of office for part of today.`
            : `I'm on leave and back on ${back}.`,
          partOfDay,
        },
        url: portal ? `${portal}/ess/leave` : undefined,
      },
    ];
  }

  /** Approved leave that hasn't ended, for someone who just connected. */
  async upcomingFor(userId: string) {
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: DEFAULT_TIME_ZONE,
    }).format(new Date());
    const rows = await this.db
      .select({ id: leaveRequests.id })
      .from(leaveRequests)
      .innerJoin(employees, eq(employees.id, leaveRequests.employeeId))
      .where(
        and(
          eq(employees.userId, userId),
          eq(leaveRequests.status, 'approved'),
          gte(leaveRequests.endDate, today),
        ),
      )
      .execute();
    return rows.map((r) => r.id);
  }
}
