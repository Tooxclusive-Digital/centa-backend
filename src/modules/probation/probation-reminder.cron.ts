import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { and, eq, inArray, isNotNull, or } from 'drizzle-orm';

import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';

import { ProbationService } from './probation.service';
import { TrackJob } from 'src/common/jobs/track-job';

/** Days before the end date that the line manager is told. */
const REMIND_AT = [14, 3];

const daysUntil = (date: string) =>
  Math.round(
    (Date.parse(`${date.slice(0, 10)}T00:00:00Z`) -
      Date.parse(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`)) /
      86_400_000,
  );

@Injectable()
export class ProbationReminderCron {
  private readonly logger = new Logger(ProbationReminderCron.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly probation: ProbationService,
    private readonly pusher: PusherService,
    private readonly push: PushNotificationService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  @TrackJob('probation-reminders')
  async run() {
    const rows = await this.db
      .select({
        id: employees.id,
        companyId: employees.companyId,
        firstName: employees.firstName,
        lastName: employees.lastName,
        probationEndDate: employees.probationEndDate,
      })
      .from(employees)
      .where(
        and(
          isNotNull(employees.probationEndDate),
          or(
            eq(employees.employmentStatus, 'probation'),
            and(
              eq(employees.confirmed, false),
              inArray(employees.employmentStatus, ['active', 'on_leave']),
            ),
          ),
        ),
      )
      .execute();

    const due = rows.filter((row) =>
      REMIND_AT.includes(daysUntil(row.probationEndDate as string)),
    );
    if (!due.length) return;

    const latest = await this.probation.latestFor(due.map((row) => row.id));
    let sent = 0;
    for (const person of due) {
      try {
        // Already with HR, or decided: nothing for the manager to do.
        const status = latest.get(person.id)?.status;
        if (status && status !== 'sent_back') continue;

        const manager = await this.scope.lineManagerUserId(
          person.companyId,
          person.id,
        );
        const employeeId = manager
          ? await this.scope.employeeIdOfUser(person.companyId, manager)
          : null;
        if (!employeeId) continue;

        const days = daysUntil(person.probationEndDate as string);
        const body = `${person.firstName} ${person.lastName}’s probation ends in ${days} days. Say whether to confirm, extend or end it.`;
        await this.pusher.createEmployeeNotification(
          person.companyId,
          employeeId,
          body,
          'team',
        );
        await this.push.createAndSendToEmployee(employeeId, {
          title: 'Probation ending soon',
          body,
          type: 'message',
          // Home, where the manager's probation card asks for a decision.
          route: '/(tabs)',
          data: {},
        });
        sent++;
      } catch (error) {
        this.logger.error(`Probation reminder failed for ${person.id}`, error);
      }
    }
    if (sent) this.logger.log(`Sent ${sent} probation reminder(s)`);
  }
}
