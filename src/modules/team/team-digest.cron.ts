import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cron } from '@nestjs/schedule';
import { eq, inArray } from 'drizzle-orm';

import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companies, companyRoles, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { ApprovalsService } from 'src/modules/approvals/approvals.service';
import { GoalNotificationService } from 'src/modules/notification/services/goal-notification.service';
import type { ManagerDigest } from 'src/modules/notification/templates/manager-digest.html';

import { TeamService } from './team.service';
import { TrackJob } from 'src/common/jobs/track-job';

const WEEK_DAYS = 7;

const addDays = (day: string, days: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const COMING_UP: Record<string, string> = {
  probation: 'probation ends',
  birthday: 'birthday',
  anniversary: 'work anniversary',
};

/** Monday mornings, for companies that switch it on. Nothing to say, no email. */
@Injectable()
export class TeamDigestCron {
  private readonly logger = new Logger(TeamDigestCron.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly settings: CompanySettingsService,
    private readonly team: TeamService,
    private readonly approvals: ApprovalsService,
    private readonly notifications: GoalNotificationService,
    private readonly config: ConfigService,
  ) {}

  @Cron('0 8 * * 1')
  @TrackJob('manager-digest')
  async run() {
    const rows = await this.db.select({ id: companies.id }).from(companies);
    let sent = 0;
    for (const { id } of rows) {
      try {
        const map = await this.settings.fetchSettings(id, [
          'performance.manager_digest',
        ]);
        if (map['performance.manager_digest'] !== true) continue;
        sent += await this.runForCompany(id);
      } catch (error) {
        this.logger.error(`Manager digest failed for ${id}`, error);
      }
    }
    if (sent) this.logger.log(`Sent ${sent} manager digest(s)`);
  }

  /** What one manager's email would say, or null if there's nothing to say. */
  async digestFor(
    user: User,
    firstName: string,
  ): Promise<ManagerDigest | null> {
    const overview = await this.team.overview(user);
    const direct = overview.people.filter((person) => person.isDirect);
    if (!direct.length) return null;

    const summary = await this.approvals.summary(user);
    const ids = new Set(direct.map((person) => person.id));
    const weekEnd = addDays(overview.today, WEEK_DAYS);

    const offThisWeek = [
      ...new Set(
        overview.leave
          .filter(
            (row) =>
              ids.has(row.employeeId) &&
              row.status === 'approved' &&
              row.startDate <= weekEnd,
          )
          .map((row) => row.name),
      ),
    ];
    const comingUp = overview.comingUp
      .filter((item) => ids.has(item.employeeId) && item.inDays <= WEEK_DAYS)
      .map((item) => `${item.name}: ${COMING_UP[item.kind]}`);

    const digest: ManagerDigest = {
      firstName,
      url: `${this.config.get<string>('EMPLOYEE_PORTAL_URL') || ''}/ess/team`,
      approvals: summary.count,
      overdueTasks: direct.reduce((sum, p) => sum + p.tasks.overdue, 0),
      reviewsToStart: direct.filter((p) => p.canStartReview).length,
      checklistItems: overview.managerTasks.length,
      offThisWeek,
      comingUp,
    };
    const hasNews =
      digest.approvals ||
      digest.overdueTasks ||
      digest.reviewsToStart ||
      digest.checklistItems ||
      offThisWeek.length ||
      comingUp.length;
    return hasNews ? digest : null;
  }

  private async runForCompany(companyId: string) {
    const lines = await this.scope.allLines(companyId);
    const byId = new Map(lines.map((line) => [line.id, line]));
    const managerUserIds = [
      ...new Set(
        lines
          .map((line) =>
            line.managerId ? byId.get(line.managerId)?.userId : null,
          )
          .filter(Boolean),
      ),
    ] as string[];
    if (!managerUserIds.length) return 0;

    const managers = await this.db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        role: companyRoles.name,
      })
      .from(users)
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .where(inArray(users.id, managerUserIds))
      .execute();

    let sent = 0;
    for (const manager of managers) {
      try {
        const digest = await this.digestFor(
          { id: manager.id, role: manager.role, companyId } as User,
          manager.firstName ?? '',
        );
        if (!digest) continue;
        await this.notifications.sendManagerDigest(manager.email, digest);
        sent++;
      } catch (error) {
        this.logger.error(`Digest failed for ${manager.id}`, error);
      }
    }
    return sent;
  }
}
