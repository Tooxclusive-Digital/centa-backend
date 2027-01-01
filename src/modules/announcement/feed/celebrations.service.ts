import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { type SQL, and, eq, inArray, isNotNull, sql } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  companies,
  companyRoles,
  departments,
  employees,
  jobRoles,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { CURRENT_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { employeeProfiles } from 'src/modules/core/employees/schema/profile.schema';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';

import {
  ANNOUNCEMENT_SCREEN,
  AnnouncementService,
} from '../announcement.service';
import {
  FeedSettingsService,
  type FeedSettings,
} from './feed-settings.service';
import { escapeHtml } from './html';
import { TrackJob } from 'src/common/jobs/track-job';

type Kind = 'birthday' | 'anniversary' | 'welcome';

type Person = {
  id: string;
  firstName: string;
  lastName: string;
  departmentId: string | null;
  department: string | null;
  managerId: string | null;
  jobTitle: string | null;
  startDate: string;
};

type Copy = {
  title: string;
  body: string;
  /** To the people they work with. */
  colleagues: { title: string; body: string };
  /** To them. */
  them: { title: string; body: string };
};

/** Roles that may sign a system post. The feed shows the company instead. */
const HR_ROLES = ['super_admin', 'admin', 'hr_manager'];

const CATEGORY = 'Celebrations';

const isLeapYear = (year: number) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

/** Today in UTC, as YYYY-MM-DD: the date at 08:00 UTC across Africa and Europe. */
export const utcToday = () => new Date().toISOString().slice(0, 10);

/** "1 year", "3 years". */
const yearsLabel = (years: number) => `${years} year${years === 1 ? '' : 's'}`;

/**
 * Each morning, a post for each birthday, work anniversary and new joiner
 * that day, for companies that have each one switched on. Posts go to the
 * feed, where colleagues react and comment. Nobody is emailed: the person
 * and the people they work with get a push, and everyone else sees it in
 * the feed.
 */
@Injectable()
export class CelebrationsService {
  private readonly logger = new Logger(CelebrationsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly announcements: AnnouncementService,
    private readonly feedSettings: FeedSettingsService,
    private readonly push: PushNotificationService,
  ) {}

  /** 08:00 server time (UTC), which is 09:00 in Lagos. */
  @Cron('0 8 * * *')
  @TrackJob('celebrations')
  async runDaily() {
    const today = utcToday();
    this.logger.log({ op: 'celebrations.start', today });
    const rows = await this.db
      .select({ id: companies.id })
      .from(companies)
      .execute();
    for (const { id } of rows) {
      try {
        await this.runForCompany(id, today);
      } catch (error: any) {
        this.logger.error(
          {
            op: 'celebrations.company.failed',
            companyId: id,
            msg: error?.message,
          },
          error?.stack,
        );
      }
    }
    this.logger.log({ op: 'celebrations.done', today });
  }

  /** Posts a company's celebrations for one day. Safe to run twice. */
  async runForCompany(companyId: string, today: string) {
    const settings = await this.feedSettings.get(companyId);
    if (!settings.birthdays && !settings.anniversaries && !settings.welcomes) {
      return { posted: 0 };
    }

    const authorId = await this.resolveAuthor(companyId);
    if (!authorId) {
      this.logger.warn({
        op: 'celebrations.no_author.skip',
        companyId,
        reason: 'no HR or admin account to post as',
      });
      return { posted: 0 };
    }

    const [company] = await this.db
      .select({ name: companies.name })
      .from(companies)
      .where(eq(companies.id, companyId))
      .execute();
    const companyName = company?.name || 'the company';

    const due = await this.dueOn(companyId, today, settings);
    if (!due.length) return { posted: 0 };

    const staff = await this.db
      .select({ id: employees.id, departmentId: employees.departmentId })
      .from(employees)
      .where(
        and(
          eq(employees.companyId, companyId),
          inArray(employees.employmentStatus, [...CURRENT_EMPLOYMENT_STATUSES]),
        ),
      )
      .execute();

    let posted = 0;
    for (const { kind, person } of due) {
      const copy = this.copyFor(kind, person, today, companyName);
      try {
        const created = await this.announcements.createSystemAnnouncement({
          companyId,
          createdBy: authorId,
          title: copy.title,
          body: copy.body,
          categoryName: CATEGORY,
          kind,
          subjectEmployeeId: person.id,
          celebratedOn: today,
          skipPush: true,
          skipEmail: true,
        });
        if (!created) continue; // already posted today
        posted++;
        await this.tell(companyId, created.id, person, staff, copy);
      } catch (error: any) {
        this.logger.error({
          op: 'celebrations.post.failed',
          companyId,
          kind,
          employeeId: person.id,
          msg: error?.message,
        });
      }
    }
    return { posted };
  }

  /** Who has a birthday, a work anniversary or a first day on this date. */
  private async dueOn(
    companyId: string,
    today: string,
    settings: FeedSettings,
  ): Promise<{ kind: Kind; person: Person }[]> {
    const year = Number(today.slice(0, 4));
    const monthDay = today.slice(5);
    // Born or started on 29 February: celebrated on the 28th in other years.
    const days =
      monthDay === '02-28' && !isLeapYear(year)
        ? ['02-28', '02-29']
        : [monthDay];
    const start = employees.employmentStartDate;
    const wellFormed = sql`${start} ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}'`;

    const find = (where: SQL | undefined) =>
      this.db
        .selectDistinctOn([employees.id], {
          id: employees.id,
          firstName: employees.firstName,
          lastName: employees.lastName,
          departmentId: employees.departmentId,
          department: departments.name,
          managerId: employees.managerId,
          jobTitle: jobRoles.title,
          startDate: employees.employmentStartDate,
        })
        .from(employees)
        .leftJoin(departments, eq(departments.id, employees.departmentId))
        .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
        .leftJoin(
          employeeProfiles,
          eq(employeeProfiles.employeeId, employees.id),
        )
        .where(
          and(
            eq(employees.companyId, companyId),
            inArray(employees.employmentStatus, [
              ...CURRENT_EMPLOYMENT_STATUSES,
            ]),
            where,
          ),
        )
        .orderBy(employees.id)
        .execute();

    const [birthdays, anniversaries, welcomes] = await Promise.all([
      settings.birthdays
        ? find(
            and(
              isNotNull(employeeProfiles.dateOfBirth),
              inArray(
                sql`to_char(${employeeProfiles.dateOfBirth}, 'MM-DD')`,
                days,
              ),
              // A birth year of this year is a placeholder, not a birthday.
              sql`extract(year from ${employeeProfiles.dateOfBirth}) < ${year}`,
              eq(employeeProfiles.hideBirthday, false),
            ),
          )
        : [],
      settings.anniversaries
        ? find(
            and(
              wellFormed,
              inArray(sql`substr(${start}, 6, 5)`, days),
              // At least a year in. Compared as text, as the column is.
              sql`substr(${start}, 1, 4) < ${String(year)}`,
            ),
          )
        : [],
      settings.welcomes
        ? find(and(wellFormed, sql`left(${start}, 10) = ${today}`))
        : [],
    ]);

    return [
      ...welcomes.map((person) => ({ kind: 'welcome' as const, person })),
      ...birthdays.map((person) => ({ kind: 'birthday' as const, person })),
      ...anniversaries.map((person) => ({
        kind: 'anniversary' as const,
        person,
      })),
    ];
  }

  private copyFor(
    kind: Kind,
    person: Person,
    today: string,
    companyName: string,
  ): Copy {
    const name = `${person.firstName} ${person.lastName}`;
    const first = person.firstName;
    const who = `<strong>${escapeHtml(name)}</strong>`;
    const fromDept = person.department
      ? ` from ${escapeHtml(person.department)}`
      : '';

    if (kind === 'birthday') {
      return {
        title: `🎂 Happy birthday, ${name}!`,
        body:
          `<p>Today we're celebrating ${who}${fromDept}.</p>` +
          `<p>Leave a comment to send your wishes. 🎉</p>`,
        colleagues: {
          title: `🎂 It's ${first}'s birthday`,
          body: 'Tap to send your wishes.',
        },
        them: {
          title: `🎂 Happy birthday, ${first}!`,
          body: `Everyone at ${companyName} can send their wishes on today's post.`,
        },
      };
    }

    if (kind === 'anniversary') {
      const years =
        Number(today.slice(0, 4)) - Number(person.startDate.slice(0, 4));
      const label = yearsLabel(years);
      return {
        title: `🎉 ${name}: ${label} at ${companyName}`,
        body:
          `<p>${who}${fromDept} joined us ${label} ago today.</p>` +
          `<p>Leave a comment to congratulate them.</p>`,
        colleagues: {
          title: `🎉 ${first} has been with us ${label}`,
          body: 'Tap to congratulate them.',
        },
        them: {
          title: `🎉 ${label} at ${companyName} today`,
          body: 'Thank you. Your colleagues can congratulate you on today’s post.',
        },
      };
    }

    const role = person.jobTitle ? ` as ${escapeHtml(person.jobTitle)}` : '';
    const team = person.department
      ? ` in ${escapeHtml(person.department)}`
      : '';
    return {
      title: `👋 Welcome, ${name}!`,
      body:
        `<p>${who} joins us today${role}${team}.</p>` +
        `<p>Leave a comment to say hello.</p>`,
      colleagues: {
        title: `👋 ${first} joins ${person.department ?? 'the team'} today`,
        body: 'Tap to say welcome.',
      },
      them: {
        title: `👋 Welcome to ${companyName}, ${first}!`,
        body: 'Your colleagues can say hello on today’s post.',
      },
    };
  }

  /** A push to them, and one to their department and their manager. */
  private async tell(
    companyId: string,
    postId: string,
    person: Person,
    staff: { id: string; departmentId: string | null }[],
    copy: Copy,
  ) {
    const opens = {
      type: 'message',
      route: ANNOUNCEMENT_SCREEN,
      data: { id: postId },
    };
    const colleagues = new Set(
      person.departmentId
        ? staff
            .filter((row) => row.departmentId === person.departmentId)
            .map((row) => row.id)
        : [],
    );
    if (person.managerId) colleagues.add(person.managerId);
    colleagues.delete(person.id);

    try {
      await this.push.createAndSendToEmployee(person.id, {
        ...copy.them,
        ...opens,
      });
      // An empty list would mean the whole company.
      if (colleagues.size) {
        await this.push.createAndSendToCompany(
          companyId,
          { ...copy.colleagues, ...opens },
          { employeeIds: [...colleagues] },
        );
      }
    } catch (error: any) {
      // The post is up; a failed push must not undo it.
      this.logger.error({
        op: 'celebrations.push.failed',
        companyId,
        postId,
        msg: error?.message,
      });
    }
  }

  /**
   * An HR or admin account to post as. Posts need an author, and the feed
   * shows the company's name on celebrations instead.
   */
  private async resolveAuthor(companyId: string) {
    const [author] = await this.db
      .select({ id: users.id })
      .from(users)
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .where(
        and(
          eq(users.companyId, companyId),
          inArray(companyRoles.name, HR_ROLES),
        ),
      )
      .limit(1)
      .execute();
    return author?.id ?? null;
  }
}
