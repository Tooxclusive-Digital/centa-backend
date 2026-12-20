import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, gte, inArray, lte } from 'drizzle-orm';
import { formatInTimeZone } from 'date-fns-tz';

import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  departments,
  employeeProfiles,
  employees,
  jobRoles,
  performanceCycles,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { leaveRequests } from 'src/modules/leave/schema/leave-requests.schema';
import { leaveTypes } from 'src/modules/leave/schema/leave-types.schema';
import { performanceAssessments } from 'src/modules/performance/assessments/schema/performance-assessments.schema';
import { performanceGoalUpdates } from 'src/modules/performance/goals/schema/performance-goal-updates.schema';
import { performanceGoals } from 'src/modules/performance/goals/schema/performance-goals.schema';
import { oneOnOnes } from 'src/modules/performance/one-on-ones/schema/one-on-ones.schema';
import { ClockInOutService } from 'src/modules/time/clock-in-out/clock-in-out.service';
import { AttendanceSettingsService } from 'src/modules/time/settings/attendance-settings.service';
import { ProbationService } from 'src/modules/probation/probation.service';

import { CalibrationService } from 'src/modules/performance/calibration/calibration.service';

import { TeamTasksService, type ManagerTask } from './team-tasks.service';
import { anyOf } from 'src/common/sql-any-of';

/** How far ahead the calendar and "coming up" look. */
const LOOK_AHEAD_DAYS = 30;

const CURRENT_STAFF = ['active', 'probation', 'on_leave'] as const;

const DAY = /^\d{4}-\d{2}-\d{2}/;

const addDays = (day: string, days: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const daysBetween = (from: string, to: string) =>
  Math.round(
    (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
      86_400_000,
  );

const isLeapYear = (year: number) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

/** The next time a date's month and day comes round, today included. */
function nextOccurrence(date: string, today: string) {
  const [, month, day] = date.slice(0, 10).split('-');
  const inYear = (year: number) =>
    month === '02' && day === '29' && !isLeapYear(year)
      ? `${year}-02-28`
      : `${year}-${month}-${day}`;
  const year = Number(today.slice(0, 4));
  const thisYear = inYear(year);
  return thisYear >= today ? thisYear : inYear(year + 1);
}

export type ComingUp = {
  kind: 'probation' | 'birthday' | 'anniversary' | 'one_on_one';
  employeeId: string;
  name: string;
  avatarUrl: string | null;
  date: string;
  /** Negative when a probation end date has already passed. */
  inDays: number;
  years: number | null;
  /** A 1-on-1: which, and when exactly. */
  meetingId?: string;
  at?: string;
};

type TeamPerson = {
  id: string;
  name: string;
  email: string | null;
  avatarUrl: string | null;
  jobRole: string | null;
  department: string | null;
  isDirect: boolean;
  managerName: string | null;
  today: { status: string; checkInTime: string | null };
  tasks: {
    open: number;
    overdue: number;
    waitingApproval: number;
    progress: number;
  };
  review: { id: string; status: string | null } | null;
  canStartReview: boolean;
};

type TeamLeaveRow = {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  status: string;
  leaveType: string;
  name: string;
  avatarUrl: string | null;
};

type ComingUpRow = ComingUp & {
  probationReview: {
    status: string;
    recommendation: string;
    decisionNote: string | null;
  } | null;
  canRecommend: boolean;
};

/**
 * Everything a manager needs about the people under them, on one page.
 * Always the reporting line: HR see their own team here, not the company.
 */
@Injectable()
export class TeamService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly clockInOut: ClockInOutService,
    private readonly attendanceSettings: AttendanceSettingsService,
    private readonly probation: ProbationService,
    private readonly teamTasks: TeamTasksService,
    private readonly calibration: CalibrationService,
  ) {}

  /**
   * `oneOnOnes`: include upcoming 1-on-1s in Coming up. Only clients
   * that know how to show them ask (the web; the app from 2.1). The 2.0
   * app would show them as a name with a blank line.
   */
  async overview(user: User, opts: { oneOnOnes?: boolean } = {}) {
    const { companyId } = user;
    const timeZone =
      await this.attendanceSettings.getCompanyTimeZone(companyId);
    const today = formatInTimeZone(new Date(), timeZone, 'yyyy-MM-dd');
    const empty = {
      today,
      cycle: null,
      people: [] as TeamPerson[],
      leave: [] as TeamLeaveRow[],
      comingUp: [] as ComingUpRow[],
      managerTasks: [] as ManagerTask[],
      canCalibrate: false,
    };

    const me = await this.scope.employeeIdOf(user);
    if (!me) return empty;
    const below = [...(await this.scope.below(companyId, me))];
    if (!below.length) return empty;

    const people = await this.db
      .select({
        id: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
        email: employees.email,
        managerId: employees.managerId,
        employmentStatus: employees.employmentStatus,
        employmentStartDate: employees.employmentStartDate,
        probationEndDate: employees.probationEndDate,
        confirmed: employees.confirmed,
        avatarUrl: users.avatar,
        jobRole: jobRoles.title,
        department: departments.name,
        dateOfBirth: employeeProfiles.dateOfBirth,
        hideBirthday: employeeProfiles.hideBirthday,
      })
      .from(employees)
      .leftJoin(users, eq(users.id, employees.userId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(employeeProfiles, eq(employeeProfiles.employeeId, employees.id))
      .where(
        and(
          inArray(employees.id, below),
          inArray(employees.employmentStatus, [...CURRENT_STAFF]),
        ),
      )
      .orderBy(employees.firstName, employees.lastName)
      .execute();
    if (!people.length) return empty;

    const ids = people.map((person) => person.id);
    const managerNames = await this.namesOf([
      ...new Set(people.map((person) => person.managerId).filter(Boolean)),
    ] as string[]);
    const until = addDays(today, LOOK_AHEAD_DAYS);

    const [probationState, managerTasks, meetings] = await Promise.all([
      this.probation.latestFor(ids),
      this.teamTasks.list(user),
      // Your 1-on-1s with people under you, still to come.
      me && opts.oneOnOnes
        ? this.db
            .select({
              id: oneOnOnes.id,
              reportId: oneOnOnes.reportId,
              scheduledFor: oneOnOnes.scheduledFor,
            })
            .from(oneOnOnes)
            .where(
              and(
                eq(oneOnOnes.companyId, companyId),
                eq(oneOnOnes.managerId, me),
                eq(oneOnOnes.status, 'scheduled'),
                gte(oneOnOnes.scheduledFor, new Date()),
                lte(
                  oneOnOnes.scheduledFor,
                  new Date(Date.now() + (LOOK_AHEAD_DAYS + 1) * 86_400_000),
                ),
              ),
            )
            .execute()
        : Promise.resolve([]),
    ]);

    const [attendance, tasks, cycle, leave] = await Promise.all([
      this.clockInOut.getDailyDashboardStats(companyId),
      this.taskStats(ids, today),
      this.currentCycle(companyId, today),
      this.db
        .select({
          id: leaveRequests.id,
          employeeId: leaveRequests.employeeId,
          startDate: leaveRequests.startDate,
          endDate: leaveRequests.endDate,
          status: leaveRequests.status,
          leaveType: leaveTypes.name,
        })
        .from(leaveRequests)
        .leftJoin(leaveTypes, eq(leaveTypes.id, leaveRequests.leaveTypeId))
        .where(
          and(
            inArray(leaveRequests.employeeId, ids),
            inArray(leaveRequests.status, ['approved', 'pending']),
            gte(leaveRequests.endDate, today),
            lte(leaveRequests.startDate, until),
          ),
        )
        .orderBy(leaveRequests.startDate)
        .execute(),
    ]);

    const reviews = cycle
      ? await this.managerReviews(ids, cycle.id)
      : new Map();
    const todayByEmployee = new Map(
      (attendance.summaryList as { employeeId: string }[]).map((row) => [
        row.employeeId,
        row as {
          employeeId: string;
          status: string;
          checkInTime: string | null;
        },
      ]),
    );

    const nameOf = (person: (typeof people)[number]) =>
      `${person.firstName} ${person.lastName}`.trim();
    const byId = new Map(people.map((person) => [person.id, person]));

    return {
      today,
      cycle,
      people: people.map((person) => {
        const day = todayByEmployee.get(person.id);
        const review = reviews.get(person.id) ?? null;
        const isDirect = person.managerId === me;
        return {
          id: person.id,
          name: nameOf(person),
          email: person.email,
          avatarUrl: person.avatarUrl ?? null,
          jobRole: person.jobRole ?? null,
          department: person.department ?? null,
          isDirect,
          managerName: person.managerId
            ? (managerNames.get(person.managerId) ?? null)
            : null,
          // Not on today's list means the rota has them off.
          today: {
            status: day?.status ?? 'not_rostered',
            checkInTime: day?.checkInTime ?? null,
          },
          tasks: tasks.get(person.id) ?? {
            open: 0,
            overdue: 0,
            waitingApproval: 0,
            progress: 0,
          },
          review,
          // The manager review belongs to their direct line manager.
          canStartReview: isDirect && !review && Boolean(cycle),
        };
      }),
      leave: leave.map((row) => {
        const person = byId.get(row.employeeId);
        return {
          ...row,
          leaveType: row.leaveType ?? 'Leave',
          name: person ? nameOf(person) : 'Employee',
          avatarUrl: person?.avatarUrl ?? null,
        };
      }),
      comingUp: [
        ...this.comingUp(people, today, until, nameOf),
        ...meetings.flatMap((meeting): ComingUp[] => {
          const person = byId.get(meeting.reportId);
          const date = formatInTimeZone(
            meeting.scheduledFor,
            timeZone,
            'yyyy-MM-dd',
          );
          if (!person || date > until) return [];
          return [
            {
              kind: 'one_on_one',
              employeeId: person.id,
              name: nameOf(person),
              avatarUrl: person.avatarUrl ?? null,
              date,
              inDays: daysBetween(today, date),
              years: null,
              meetingId: meeting.id,
              at: new Date(meeting.scheduledFor).toISOString(),
            },
          ];
        }),
      ]
        // Soonest first; on the same day, by time.
        .sort(
          (a, b) =>
            a.inDays - b.inDays || (a.at ?? '').localeCompare(b.at ?? ''),
        )
        // A decision to end stays out of the way while HR offboards them.
        .filter(
          (item) =>
            item.kind !== 'probation' ||
            probationState.get(item.employeeId)?.status !== 'ended',
        )
        .map((item) => ({
          ...item,
          probationReview:
            item.kind === 'probation'
              ? (probationState.get(item.employeeId) ?? null)
              : null,
          // The line manager recommends, whoever else can see them.
          canRecommend:
            item.kind === 'probation' &&
            byId.get(item.employeeId)?.managerId === me,
        })),
      managerTasks,
      canCalibrate: await this.calibration.canCalibrate(user),
    };
  }

  private async namesOf(ids: string[]) {
    if (!ids.length) return new Map<string, string>();
    const rows = await this.db
      .select({
        id: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
      })
      .from(employees)
      .where(inArray(employees.id, ids))
      .execute();
    return new Map(
      rows.map((row) => [row.id, `${row.firstName} ${row.lastName}`.trim()]),
    );
  }

  /** Open work per person: progress is each open task's latest update. */
  private async taskStats(ids: string[], today: string) {
    const goals = await this.db
      .select({
        id: performanceGoals.id,
        employeeId: performanceGoals.employeeId,
        status: performanceGoals.status,
        dueDate: performanceGoals.dueDate,
      })
      .from(performanceGoals)
      .where(
        and(
          inArray(performanceGoals.employeeId, ids),
          eq(performanceGoals.isArchived, false),
          inArray(performanceGoals.status, [
            'active',
            'published',
            'pending_approval',
          ]),
        ),
      )
      .execute();

    const latest = new Map<string, number>();
    if (goals.length) {
      const updates = await this.db
        .selectDistinctOn([performanceGoalUpdates.goalId], {
          goalId: performanceGoalUpdates.goalId,
          progress: performanceGoalUpdates.progress,
        })
        .from(performanceGoalUpdates)
        .where(
          anyOf(
            performanceGoalUpdates.goalId,
            goals.map((goal) => goal.id),
          ),
        )
        .orderBy(
          performanceGoalUpdates.goalId,
          desc(performanceGoalUpdates.createdAt),
        )
        .execute();
      for (const update of updates) {
        latest.set(update.goalId, update.progress);
      }
    }

    const totals = new Map<
      string,
      { open: number; overdue: number; waitingApproval: number; sum: number }
    >();
    for (const goal of goals) {
      if (!goal.employeeId) continue;
      const row = totals.get(goal.employeeId) ?? {
        open: 0,
        overdue: 0,
        waitingApproval: 0,
        sum: 0,
      };
      if (goal.status === 'pending_approval') {
        row.waitingApproval++;
      } else {
        const progress = latest.get(goal.id) ?? 0;
        if (progress < 100) {
          row.open++;
          row.sum += progress;
          if (goal.dueDate && goal.dueDate.slice(0, 10) < today) row.overdue++;
        }
      }
      totals.set(goal.employeeId, row);
    }

    return new Map(
      [...totals].map(([id, { open, overdue, waitingApproval, sum }]) => [
        id,
        {
          open,
          overdue,
          waitingApproval,
          progress: open ? Math.round(sum / open) : 0,
        },
      ]),
    );
  }

  private async currentCycle(companyId: string, today: string) {
    const [cycle] = await this.db
      .select({
        id: performanceCycles.id,
        name: performanceCycles.name,
        endDate: performanceCycles.endDate,
      })
      .from(performanceCycles)
      .where(
        and(
          eq(performanceCycles.companyId, companyId),
          lte(performanceCycles.startDate, today),
          gte(performanceCycles.endDate, today),
        ),
      )
      .limit(1)
      .execute();
    return cycle ?? null;
  }

  private async managerReviews(ids: string[], cycleId: string) {
    const rows = await this.db
      .select({
        id: performanceAssessments.id,
        revieweeId: performanceAssessments.revieweeId,
        status: performanceAssessments.status,
      })
      .from(performanceAssessments)
      .where(
        and(
          eq(performanceAssessments.cycleId, cycleId),
          eq(performanceAssessments.type, 'manager'),
          inArray(performanceAssessments.revieweeId, ids),
        ),
      )
      .execute();
    return new Map(
      rows.map((row) => [row.revieweeId, { id: row.id, status: row.status }]),
    );
  }

  /** Only a birthday's month and day leaves the server, never the year. */
  private comingUp<
    T extends {
      id: string;
      avatarUrl: string | null;
      employmentStatus: string | null;
      employmentStartDate: string;
      probationEndDate: string | null;
      confirmed: boolean | null;
      dateOfBirth: string | null;
      hideBirthday?: boolean | null;
    },
  >(
    people: T[],
    today: string,
    until: string,
    nameOf: (person: T) => string,
  ): ComingUp[] {
    const out: ComingUp[] = [];
    for (const person of people) {
      const base = {
        employeeId: person.id,
        name: nameOf(person),
        avatarUrl: person.avatarUrl ?? null,
      };

      const onProbation =
        person.employmentStatus === 'probation' || person.confirmed === false;
      if (
        onProbation &&
        person.probationEndDate &&
        DAY.test(person.probationEndDate)
      ) {
        const date = person.probationEndDate.slice(0, 10);
        // A date already passed stays here until someone confirms them.
        if (date <= until) {
          out.push({
            ...base,
            kind: 'probation',
            date,
            inDays: daysBetween(today, date),
            years: null,
          });
        }
      }

      if (
        person.dateOfBirth &&
        !person.hideBirthday &&
        DAY.test(person.dateOfBirth)
      ) {
        const date = nextOccurrence(person.dateOfBirth, today);
        if (date <= until) {
          out.push({
            ...base,
            kind: 'birthday',
            date,
            inDays: daysBetween(today, date),
            years: null,
          });
        }
      }

      if (DAY.test(person.employmentStartDate)) {
        const date = nextOccurrence(person.employmentStartDate, today);
        const years =
          Number(date.slice(0, 4)) -
          Number(person.employmentStartDate.slice(0, 4));
        if (date <= until && years >= 1) {
          out.push({
            ...base,
            kind: 'anniversary',
            date,
            inDays: daysBetween(today, date),
            years,
          });
        }
      }
    }
    return out.sort((a, b) => a.inDays - b.inDays);
  }
}
