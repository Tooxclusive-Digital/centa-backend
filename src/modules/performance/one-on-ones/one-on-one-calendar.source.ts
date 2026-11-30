import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { and, eq, gt, inArray } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { LEAVER_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { CalendarSyncService } from 'src/modules/integrations/calendar/calendar-sync.service';
import type {
  CalendarEntry,
  CalendarSource,
  ExternalChange,
} from 'src/modules/integrations/calendar/calendar.types';
import { DEFAULT_TIME_ZONE } from 'src/modules/integrations/integration-keys';

import { OneOnOneNotifier } from './one-on-one-notifier.service';
import { oneOnOnes } from './schema/one-on-ones.schema';

/**
 * A 1-on-1 on the manager's own calendar, with the report invited and a
 * Meet or Teams link. Completed meetings keep their event; a cancelled one
 * leaves both calendars.
 */
@Injectable()
export class OneOnOneCalendarSource implements CalendarSource, OnModuleInit {
  readonly kind = 'one_on_one' as const;
  readonly feature = 'oneOnOnes' as const;

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly config: ConfigService,
    private readonly calendar: CalendarSyncService,
    private readonly notifier: OneOnOneNotifier,
  ) {}

  onModuleInit() {
    this.calendar.register(this);
  }

  private url(id: string) {
    const base = this.config.get<string>('EMPLOYEE_PORTAL_URL');
    return base ? `${base}/ess/performance/one-on-ones/${id}` : undefined;
  }

  async entries(id: string): Promise<CalendarEntry[]> {
    const [meeting] = await this.db
      .select()
      .from(oneOnOnes)
      .where(eq(oneOnOnes.id, id))
      .limit(1)
      .execute();
    if (!meeting || meeting.status === 'cancelled') return [];

    const people = await this.db
      .select({
        id: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
        email: employees.email,
        userId: employees.userId,
        employmentStatus: employees.employmentStatus,
      })
      .from(employees)
      .where(inArray(employees.id, [meeting.managerId, meeting.reportId]))
      .execute();
    const manager = people.find((p) => p.id === meeting.managerId);
    const report = people.find((p) => p.id === meeting.reportId);
    if (!manager?.userId || !report) return [];

    const name = (p: { firstName: string; lastName: string }) =>
      `${p.firstName} ${p.lastName}`.trim();
    const reportEmployed = !(
      LEAVER_EMPLOYMENT_STATUSES as readonly string[]
    ).includes(report.employmentStatus ?? '');
    const start = new Date(meeting.scheduledFor);
    return [
      {
        ownerUserId: manager.userId,
        companyId: meeting.companyId,
        title: `1-on-1: ${name(manager)} and ${name(report)}`,
        description: 'The agenda, shared notes and open items are in CentaHR.',
        timeZone: DEFAULT_TIME_ZONE,
        start,
        end: new Date(start.getTime() + meeting.durationMins * 60_000),
        attendees:
          report.email && reportEmployed
            ? [{ email: report.email, name: name(report) }]
            : [],
        conference: true,
        url: this.url(meeting.id),
      },
    ];
  }

  /** The manager's upcoming 1-on-1s. */
  async upcomingFor(userId: string) {
    const [me] = await this.db
      .select({ id: employees.id })
      .from(employees)
      .where(eq(employees.userId, userId))
      .limit(1)
      .execute();
    if (!me) return [];
    const rows = await this.db
      .select({ id: oneOnOnes.id })
      .from(oneOnOnes)
      .where(
        and(
          eq(oneOnOnes.managerId, me.id),
          eq(oneOnOnes.status, 'scheduled'),
          gt(oneOnOnes.scheduledFor, new Date()),
        ),
      )
      .execute();
    return rows.map((r) => r.id);
  }

  /** Moved or deleted in the manager's calendar: CentaHR follows. */
  async onExternalChange(
    id: string,
    change: ExternalChange,
    actorUserId: string,
  ) {
    const [meeting] = await this.db
      .select()
      .from(oneOnOnes)
      .where(eq(oneOnOnes.id, id))
      .limit(1)
      .execute();
    if (!meeting || meeting.status !== 'scheduled') return;

    if (change.kind === 'cancelled') {
      await this.db
        .update(oneOnOnes)
        .set({ status: 'cancelled' })
        .where(eq(oneOnOnes.id, id))
        .execute();
      await this.notifier.cancelled(id, actorUserId, { viaCalendar: true });
      return;
    }

    const previous = new Date(meeting.scheduledFor);
    const minutes = Math.round(
      (change.end.getTime() - change.start.getTime()) / 60_000,
    );
    await this.db
      .update(oneOnOnes)
      .set({
        scheduledFor: change.start,
        durationMins:
          minutes > 0 && minutes <= 480 ? minutes : meeting.durationMins,
      })
      .where(eq(oneOnOnes.id, id))
      .execute();
    if (previous.getTime() !== change.start.getTime()) {
      await this.notifier.rescheduled(id, previous, actorUserId, {
        viaCalendar: true,
      });
    }
  }
}
