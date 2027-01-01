import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { ApprovalRoutingService } from 'src/common/approvals/approval-routing.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companies } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';

import {
  PendingApprovalsService,
  type PendingApproval,
} from './pending-approvals.service';
import { TrackJob } from 'src/common/jobs/track-job';

const KIND_NAMES: Record<PendingApproval['kind'], string> = {
  leave: 'leave request',
  expense: 'expense',
  asset: 'asset request',
  task: 'task',
  timesheet: 'timesheet correction',
  probation: 'probation recommendation',
};

/**
 * Daily. Fires on the exact day a request reaches each limit, so nobody is
 * nagged every morning: one reminder, then one escalation.
 */
@Injectable()
export class ApprovalReminderCron {
  private readonly logger = new Logger(ApprovalReminderCron.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly pending: PendingApprovalsService,
    private readonly routing: ApprovalRoutingService,
    private readonly scope: TeamScopeService,
    private readonly pusher: PusherService,
    private readonly push: PushNotificationService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  @TrackJob('approval-reminders')
  async run() {
    const rows = await this.db
      .select({ id: companies.id })
      .from(companies)
      .execute();
    let sent = 0;
    for (const { id } of rows) {
      try {
        sent += await this.runForCompany(id);
      } catch (error) {
        this.logger.error(`Approval reminders failed for ${id}`, error);
      }
    }
    if (sent) this.logger.log(`Sent ${sent} approval reminder(s)`);
  }

  private async runForCompany(companyId: string) {
    const [items, timing] = await Promise.all([
      this.pending.list(companyId),
      this.routing.timing(companyId),
    ]);
    let sent = 0;

    for (const item of items) {
      const age = this.routing.ageDays(item.since);
      const what = `${item.requester.name}’s ${KIND_NAMES[item.kind]}`;

      if (timing.remindAfterDays > 0 && age === timing.remindAfterDays) {
        const people = await this.approversAndStandIns(companyId, item);
        for (const userId of people) {
          sent += await this.notify(
            companyId,
            userId,
            'Waiting for your approval',
            `${what} has been waiting ${age} days for you.`,
          );
        }
      }

      if (timing.escalateAfterDays > 0 && age === timing.escalateAfterDays) {
        const people = await this.escalationTargets(companyId, item);
        for (const userId of people) {
          sent += await this.notify(
            companyId,
            userId,
            'An approval has escalated',
            `${what} has waited ${age} days, so you can now decide it.`,
          );
        }
      }
    }
    return sent;
  }

  private async approversAndStandIns(companyId: string, item: PendingApproval) {
    const approvers = await this.routing.peopleOnStep(companyId, {
      ...item.step,
      requesterUserId: item.requesterUserId,
    });
    const standIns = await Promise.all(
      approvers.map((userId) => this.routing.delegateOf(companyId, userId)),
    );
    return [
      ...new Set([...approvers, ...(standIns.filter(Boolean) as string[])]),
    ];
  }

  /** The approver's own manager, and the company's HR. */
  private async escalationTargets(companyId: string, item: PendingApproval) {
    const targets = new Set<string>();
    if (item.step.approverUserId) {
      const approverEmployee = await this.scope.employeeIdOfUser(
        companyId,
        item.step.approverUserId,
      );
      const above = approverEmployee
        ? await this.scope.lineManagerUserId(companyId, approverEmployee)
        : null;
      if (above) targets.add(above);
    }
    const hr =
      (await this.routing.firstUserWithRole(companyId, 'hr_manager')) ??
      (await this.routing.firstUserWithRole(companyId, 'super_admin'));
    if (hr) targets.add(hr);
    if (item.requesterUserId) targets.delete(item.requesterUserId);
    if (item.step.approverUserId) targets.delete(item.step.approverUserId);
    return [...targets];
  }

  private async notify(
    companyId: string,
    userId: string,
    title: string,
    body: string,
  ) {
    const employeeId = await this.scope.employeeIdOfUser(companyId, userId);
    if (!employeeId) return 0;
    await this.pusher.createEmployeeNotification(
      companyId,
      employeeId,
      body,
      'approval',
    );
    // Opens the app's Approvals tab.
    await this.push.createAndSendToEmployee(employeeId, {
      title,
      body,
      type: 'message',
      route: '/approvals',
      data: {},
    });
    return 1;
  }
}
