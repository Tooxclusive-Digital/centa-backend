import { randomUUID } from 'crypto';
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Inject, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { eq, and, desc, lt, sql, inArray, or, lte, gte } from 'drizzle-orm';
import { performanceGoals } from './schema/performance-goals.schema';
import type { User } from 'src/common/types/user.type';
import { AuditService } from 'src/modules/audit/audit.service';
import { performanceGoalUpdates } from './schema/performance-goal-updates.schema';
import { goalAttachments } from './schema/goal-attachments.schema';
import { goalComments } from './schema/goal-comments.schema';
import {
  companyLocations,
  departments,
  employees,
  groupMemberships,
  groups,
  jobRoles,
  performanceCycles,
  users,
} from 'src/drizzle/schema';
import { alias } from 'drizzle-orm/pg-core';
import { PolicyService } from './goal-policy.service';
import { GoalNotificationService } from 'src/modules/notification/services/goal-notification.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { ApprovalRoutingService } from 'src/common/approvals/approval-routing.service';
import { performanceObjectives } from '../objectives/schema/performance-objectives.schema';
import { anyOf } from 'src/common/sql-any-of';
import { kpiColumns, kpiOf, kpiView, progressFor } from './kpi';

/** An email a new goal sends: the email queue's job name and its data. */
type GoalEmail =
  | {
      job: 'sendGoalAssignment';
      data: Parameters<GoalNotificationService['sendGoalAssignment']>[0];
    }
  | {
      job: 'sendGoalApprovalRequest';
      data: Parameters<GoalNotificationService['sendGoalApprovalRequest']>[0];
    };

@Injectable()
export class GoalsService {
  private readonly logger = new Logger(GoalsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
    private readonly policy: PolicyService,
    private readonly scope: TeamScopeService,
    private readonly routing: ApprovalRoutingService,
    @InjectQueue('emailQueue') private readonly emailQueue: Queue,
  ) {}

  /**
   * A new goal's emails go through the email queue once the goal is saved,
   * so a failed or slow send can't undo the goal, and the queue retries.
   * If the queue itself is down the goal still stands; the email is lost
   * and logged.
   */
  private async queueGoalEmails(emails: GoalEmail[]) {
    for (const { job, data } of emails) {
      try {
        await this.emailQueue.add(job, data, {
          attempts: 5,
          backoff: { type: 'exponential', delay: 10_000 },
          removeOnComplete: true,
          removeOnFail: false,
        });
      } catch (error) {
        this.logger.error(
          {
            op: 'goal.email.enqueue_failed',
            job,
            goalId: data.meta?.goalId ?? null,
          },
          (error as Error)?.stack,
        );
      }
    }
  }

  /** HR and admins manage every task. */
  private isHr(user: User) {
    const role = (user as any).role ?? (user as any).userRole ?? null;
    return (
      ['super_admin', 'admin', 'hr_admin', 'hr_manager'].includes(role) ||
      this.scope.seesEveryone(user, 'performance')
    );
  }

  /** HR, anyone the owner reports to, or the default manager standing in for theirs. */
  private async managesOwner(user: User, employeeId: string | null) {
    if (this.isHr(user)) return true;
    if (!employeeId) return false;
    if (await this.scope.isUnder(user, employeeId)) return true;
    return (
      (await this.scope.lineManagerUserId(user.companyId, employeeId)) ===
      user.id
    );
  }

  /**
   * Who decides a task waiting for approval: HR, the owner's line manager,
   * their stand-in, or (once it has escalated) someone above them.
   */
  private async decidesApproval(
    user: User,
    employeeId: string,
    since: Date | string | null,
  ) {
    if (this.isHr(user)) return true;
    const approver = await this.scope.lineManagerUserId(
      user.companyId,
      employeeId,
    );
    return Boolean(await this.routing.canActFor(user, approver, since));
  }

  private async assertObjective(
    id: string | null | undefined,
    companyId: string,
  ) {
    if (!id) return;
    const [objective] = await this.db
      .select({ id: performanceObjectives.id })
      .from(performanceObjectives)
      .where(
        and(
          eq(performanceObjectives.id, id),
          eq(performanceObjectives.companyId, companyId),
          eq(performanceObjectives.isArchived, false),
        ),
      )
      .limit(1);
    if (!objective) throw new BadRequestException('Objective not found.');
  }

  isHrOrAdmin = (user: User) =>
    ['super_admin', 'admin', 'hr_admin'].includes((user as any).role);

  async getEmployeeById(tx: db, companyId: string, employeeId: string) {
    const [emp] = await tx
      .select({
        id: employees.id,
        userId: employees.userId,
        managerId: employees.managerId,
        companyId: employees.companyId,
      })
      .from(employees)
      .where(
        and(eq(employees.id, employeeId), eq(employees.companyId, companyId)),
      )
      .limit(1);

    return emp;
  }

  async create(dto: CreateGoalDto, user: User) {
    const {
      title,
      description,
      startDate,
      dueDate,
      weight,
      employeeId,
      groupId,
      status, // DO NOT trust for ESS users
      sharing,
      objectiveId,
      cycleId: inputCycleId, // ✅ optional (add to CreateGoalDto)
    } = dto as any;

    await this.assertObjective(objectiveId, user.companyId);
    const kpi = kpiColumns(dto) ?? {};

    if (!!employeeId === !!groupId) {
      throw new BadRequestException(
        'Provide exactly one owner: employeeId OR groupId.',
      );
    }

    // Normalize to YYYY-MM-DD for date columns/comparisons
    const normDate = (d: string | Date) =>
      typeof d === 'string' ? d : d.toISOString().slice(0, 10);

    const startDateStr = startDate ? normDate(startDate) : null;
    const dueDateStr = dueDate ? normDate(dueDate) : null;
    const now = new Date();

    const isPrivileged = () => {
      const role = (user as any).role ?? (user as any).userRole ?? null;
      return ['super_admin', 'admin', 'hr_admin', 'hr_manager'].includes(role);
    };

    // New tasks take the company's default visibility from the task policy.
    const { visibility } = await this.policy.getEffectivePolicy(user.companyId);

    const { created, emails } = await this.db.transaction(async (tx) => {
      /**
       * ---------------------------------------------------
       * 1) Resolve cycle
       *    - if dto.cycleId provided -> use it, derive start/due from cycle
       *    - else use startDate to locate cycle
       * ---------------------------------------------------
       */
      let cycleIdToUse: string;
      let goalStartDate: string;
      let goalDueDate: string;

      if (inputCycleId) {
        const [cycle] = await tx
          .select({
            id: performanceCycles.id,
            startDate: performanceCycles.startDate,
            endDate: performanceCycles.endDate,
          })
          .from(performanceCycles)
          .where(
            and(
              eq(performanceCycles.id, inputCycleId),
              eq(performanceCycles.companyId, user.companyId),
            ),
          )
          .limit(1);

        if (!cycle) {
          throw new BadRequestException('Selected cycle not found.');
        }

        cycleIdToUse = cycle.id;
        goalStartDate = cycle.startDate;
        goalDueDate = cycle.endDate;
      } else {
        if (!startDateStr) {
          throw new BadRequestException('Provide cycleId or startDate.');
        }

        const [cycle] = await tx
          .select({
            id: performanceCycles.id,
            startDate: performanceCycles.startDate,
            endDate: performanceCycles.endDate,
          })
          .from(performanceCycles)
          .where(
            and(
              eq(performanceCycles.companyId, user.companyId),
              lte(performanceCycles.startDate, startDateStr),
              gte(performanceCycles.endDate, startDateStr),
            ),
          )
          .limit(1);

        if (!cycle) {
          throw new BadRequestException(
            'No performance cycle covers the provided startDate.',
          );
        }

        cycleIdToUse = cycle.id;

        // If dueDate not supplied, default to cycle end
        goalStartDate = startDateStr;
        goalDueDate = dueDateStr ?? cycle.endDate;
      }

      /**
       * ---------------------------------------------------
       * 2) Resolve assigner display name (single query)
       * ---------------------------------------------------
       */
      const [assigner] = await tx
        .select({
          id: users.id,
          fullName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);

      const assignedByName = assigner?.fullName ?? `${user.id}`;

      /**
       * ---------------------------------------------------
       * 3) Resolve creator's employee record (ESS guardrails)
       * ---------------------------------------------------
       */
      const [creatorEmployee] = await tx
        .select({
          id: employees.id,
          userId: employees.userId,
          companyId: employees.companyId,
        })
        .from(employees)
        .where(
          and(
            eq(employees.userId, user.id),
            eq(employees.companyId, user.companyId),
          ),
        )
        .limit(1);

      const creatorIsPrivileged = isPrivileged();
      const creatorIsEmployee = !!creatorEmployee;

      /**
       * ---------------------------------------------------
       * 4) Determine target employees
       * ---------------------------------------------------
       */
      let targetEmployeeIds: string[] = [];

      if (employeeId) {
        targetEmployeeIds = [employeeId];
      } else {
        const members = await tx
          .select({ employeeId: groupMemberships.employeeId })
          .from(groupMemberships)
          .where(eq(groupMemberships.groupId, groupId!));

        const uniqueEmployeeIds = [
          ...new Set(members.map((m) => m.employeeId)),
        ];

        if (uniqueEmployeeIds.length === 0) {
          throw new BadRequestException('Selected group has no members.');
        }
        targetEmployeeIds = uniqueEmployeeIds;
      }

      /**
       * ---------------------------------------------------
       * 5) ESS guardrails: employee can only create for self
       * ---------------------------------------------------
       */
      // Anyone can add their own task (it then needs their manager's
      // approval); people with reports can assign tasks down their line.
      let assignsDownTheLine = false;
      if (!creatorIsPrivileged && creatorIsEmployee) {
        const selfId = creatorEmployee!.id;
        const onlySelf =
          !groupId &&
          targetEmployeeIds.length === 1 &&
          targetEmployeeIds[0] === selfId;
        if (!onlySelf) {
          const below = await this.scope.below(user.companyId, selfId);
          if (!targetEmployeeIds.every((id) => below.has(id))) {
            throw new BadRequestException(
              groupId
                ? 'Everyone in this team must report to you before you can give them a task.'
                : 'You can only create tasks for yourself or people who report to you.',
            );
          }
          assignsDownTheLine = true;
        }
      }

      /**
       * ---------------------------------------------------
       * 6) Fetch target employees info
       * ---------------------------------------------------
       */
      const employeesInfo = await tx
        .select({
          id: employees.id,
          firstName: employees.firstName,
          lastName: employees.lastName,
          email: employees.email,
          companyId: employees.companyId,
          managerId: employees.managerId,
          userId: employees.userId,
        })
        .from(employees)
        .where(inArray(employees.id, targetEmployeeIds));

      const foundIds = new Set(employeesInfo.map((e) => e.id));
      const missing = targetEmployeeIds.filter((id) => !foundIds.has(id));
      if (missing.length) {
        throw new NotFoundException(
          `Some employees not found: ${missing.join(', ')}`,
        );
      }

      const outsideCompany = employeesInfo.filter(
        (e) => e.companyId !== user.companyId,
      );
      if (outsideCompany.length) {
        throw new BadRequestException(
          'One or more employees are outside your company.',
        );
      }

      /**
       * ---------------------------------------------------
       * 7) Status rules (do NOT trust dto.status for ESS)
       * ---------------------------------------------------
       */
      const computedStatus =
        creatorIsPrivileged || assignsDownTheLine
          ? (status ?? 'draft')
          : 'pending_approval';

      /**
       * ---------------------------------------------------
       * 8) Insert goals (one per employee)
       * ---------------------------------------------------
       */
      const sharedTaskId =
        groupId && sharing === 'shared' ? randomUUID() : null;

      const goalsToInsert: (typeof performanceGoals.$inferInsert)[] =
        employeesInfo.map((emp) => ({
          title,
          description: description ?? null,
          startDate: goalStartDate,
          dueDate: goalDueDate,
          companyId: user.companyId,
          cycleId: cycleIdToUse,
          assignedAt: now,
          assignedBy: user.id,
          weight: weight ?? 0,
          status: computedStatus,
          employeeId: emp.id,
          employeeGroupId: groupId ?? null,
          sharedTaskId,
          objectiveId: objectiveId ?? null,
          visibility,
          ...kpi,
        }));

      const created = await tx
        .insert(performanceGoals)
        .values(goalsToInsert)
        .returning({
          id: performanceGoals.id,
          employeeId: performanceGoals.employeeId,
          status: performanceGoals.status,
        });

      /**
       * ---------------------------------------------------
       * 9) Create check-in schedule for each goal
       * ---------------------------------------------------
       */
      await Promise.all(
        created.map((g) =>
          this.policy.upsertGoalScheduleFromPolicy(
            g.id,
            user.companyId,
            tx as db,
          ),
        ),
      );

      /**
       * ---------------------------------------------------
       * 10) Audit
       * ---------------------------------------------------
       */
      await this.auditService.logAction({
        action: 'create',
        entity: 'performance_goal',
        entityId: created[0]?.id ?? null,
        userId: user.id,
        details:
          targetEmployeeIds.length === 1
            ? `Created goal "${title}" for 1 employee`
            : `Created goal "${title}" for ${targetEmployeeIds.length} group member(s)`,
        changes: {
          startDate: goalStartDate,
          dueDate: goalDueDate,
          cycleId: cycleIdToUse,
          weight: weight ?? 0,
          status: computedStatus,
          ownerType: employeeId ? 'employee' : 'group',
          sharedTaskId,
          count: targetEmployeeIds.length,
          creatorIsPrivileged,
          assignsDownTheLine,
        },
      });

      /**
       * ---------------------------------------------------
       * 11) Notifications
       * ---------------------------------------------------
       */
      const goalIdByEmployee = new Map(
        created.map((g) => [g.employeeId, g.id]),
      );

      if (computedStatus !== 'pending_approval') {
        // Nobody needs an email telling them about a goal they set themselves.
        const emails: GoalEmail[] = employeesInfo
          .filter((emp) => emp.userId !== user.id)
          .map((emp) => ({
            job: 'sendGoalAssignment',
            data: {
              toEmail: emp.email,
              subject: `New Goal Assigned: ${title}`,
              assignedBy: assignedByName,
              assignedTo: emp.firstName ?? '',
              title,
              dueDate: goalDueDate,
              description: description ?? '',
              progress: computedStatus,
              meta: { goalId: goalIdByEmployee.get(emp.id) ?? null },
            },
          }));
        return { created, emails };
      }

      // pending_approval path (single employee)
      const emp = employeesInfo[0];
      const goalId = goalIdByEmployee.get(emp.id) ?? null;

      // Their line manager, or the default manager if they have none.
      const managerUserId = await this.scope.lineManagerUserId(
        user.companyId,
        emp.id,
      );
      if (!managerUserId) {
        throw new BadRequestException(
          'Cannot request approval: you have no manager, and no default manager is set.',
        );
      }

      const [manager] = await tx
        .select({
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
        })
        .from(users)
        .where(eq(users.id, managerUserId))
        .limit(1);

      if (!manager?.email) {
        throw new BadRequestException(
          'Cannot request approval: manager does not have an email address.',
        );
      }

      const employeeFullName =
        `${emp.firstName ?? ''} ${emp.lastName ?? ''}`.trim();

      const emails: GoalEmail[] = [
        {
          job: 'sendGoalApprovalRequest',
          data: {
            toEmail: manager.email,
            subject: `Goal approval required: ${title}`,
            employeeName: employeeFullName,
            managerName: manager.firstName ?? '',
            title,
            dueDate: goalDueDate,
            description: description ?? '',
            meta: { goalId },
          },
        },
      ];
      return { created, emails };
    });

    await this.queueGoalEmails(emails);
    return created;
  }

  async findAll(companyId: string, status?: string) {
    const today = new Date().toISOString().slice(0, 10);
    const conditions: any[] = [eq(performanceGoals.companyId, companyId)];

    // Status handling
    if (status === 'archived') {
      conditions.push(eq(performanceGoals.isArchived, true));
    } else {
      conditions.push(eq(performanceGoals.isArchived, false));

      switch (status) {
        case 'draft':
          conditions.push(eq(performanceGoals.status, 'draft'));
          break;
        case 'incomplete':
          conditions.push(eq(performanceGoals.status, 'incomplete'));
          break;
        case 'completed':
          conditions.push(eq(performanceGoals.status, 'completed'));
          break;
        case 'overdue':
          conditions.push(
            eq(performanceGoals.status, 'incomplete'),
            lt(performanceGoals.dueDate, today),
          );
          break;
      }
    }

    const goals = await this.db
      .select({
        sharedTaskId: performanceGoals.sharedTaskId,
        id: performanceGoals.id,
        title: performanceGoals.title,
        isRecurring: performanceGoals.isRecurring,
        description: performanceGoals.description,
        parentGoalId: performanceGoals.parentGoalId,
        dueDate: performanceGoals.dueDate,
        startDate: performanceGoals.startDate,
        cycleId: performanceGoals.cycleId,
        weight: performanceGoals.weight,
        kpiUnit: performanceGoals.kpiUnit,
        kpiStart: performanceGoals.kpiStart,
        kpiTarget: performanceGoals.kpiTarget,
        kpiDirection: performanceGoals.kpiDirection,
        status: performanceGoals.status,
        isArchived: performanceGoals.isArchived,
        visibility: performanceGoals.visibility,
        assignedBy: performanceGoals.assignedBy,
        employee: sql<string>`CONCAT(${employees.firstName}, ' ', ${employees.lastName})`,
        employeeId: employees.id,
        departmentName: departments.name,
        departmentId: departments.id,
        jobRoleName: jobRoles.title,
      })
      .from(performanceGoals)
      .innerJoin(employees, eq(employees.id, performanceGoals.employeeId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .where(and(...conditions))
      .orderBy(desc(performanceGoals.assignedAt))
      .execute();

    return this.withProgress(goals);
  }

  async findAllByEmployeeId(
    companyId: string,
    employeeId: string,
    status?: string,
  ) {
    const today = new Date().toISOString().slice(0, 10);
    const conditions: any[] = [
      eq(performanceGoals.companyId, companyId),
      eq(performanceGoals.employeeId, employeeId),
    ];

    // Status handling
    if (status === 'archived') {
      conditions.push(eq(performanceGoals.isArchived, true));
    } else {
      conditions.push(eq(performanceGoals.isArchived, false));

      switch (status) {
        case 'draft':
          conditions.push(eq(performanceGoals.status, 'draft'));
          break;
        case 'incomplete':
          conditions.push(eq(performanceGoals.status, 'incomplete'));
          break;
        case 'completed':
          conditions.push(eq(performanceGoals.status, 'completed'));
          break;
        case 'overdue':
          conditions.push(
            eq(performanceGoals.status, 'incomplete'),
            lt(performanceGoals.dueDate, today),
          );
          break;
      }
    }

    const goals = await this.db
      .select({
        sharedTaskId: performanceGoals.sharedTaskId,
        id: performanceGoals.id,
        title: performanceGoals.title,
        description: performanceGoals.description,
        parentGoalId: performanceGoals.parentGoalId,
        dueDate: performanceGoals.dueDate,
        startDate: performanceGoals.startDate,
        cycleId: performanceGoals.cycleId,
        weight: performanceGoals.weight,
        kpiUnit: performanceGoals.kpiUnit,
        kpiStart: performanceGoals.kpiStart,
        kpiTarget: performanceGoals.kpiTarget,
        kpiDirection: performanceGoals.kpiDirection,
        status: performanceGoals.status,
        isArchived: performanceGoals.isArchived,
        isRecurring: performanceGoals.isRecurring,
        visibility: performanceGoals.visibility,
        assignedBy: performanceGoals.assignedBy,
        employee: sql<string>`CONCAT(${employees.firstName}, ' ', ${employees.lastName})`,
        employeeId: employees.id,
        departmentName: departments.name,
        departmentId: departments.id,
        jobRoleName: jobRoles.title,
      })
      .from(performanceGoals)
      .innerJoin(employees, eq(employees.id, performanceGoals.employeeId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .where(and(...conditions))
      .orderBy(desc(performanceGoals.assignedAt))
      .execute();

    return this.withProgress(goals);
  }

  /**
   * Each task with its latest progress and, for a measured task, its KPI:
   * the latest actual, how far to target, and whether it's on track.
   */
  private async withProgress<
    T extends {
      id: string;
      startDate?: string | null;
      dueDate?: string | null;
      kpiUnit?: string | null;
      kpiStart?: string | null;
      kpiTarget?: string | null;
      kpiDirection?: string | null;
    },
  >(goals: T[]) {
    const latest = goals.length
      ? await this.db
          .selectDistinctOn([performanceGoalUpdates.goalId], {
            goalId: performanceGoalUpdates.goalId,
            progress: performanceGoalUpdates.progress,
            value: performanceGoalUpdates.value,
          })
          .from(performanceGoalUpdates)
          .where(
            anyOf(
              performanceGoalUpdates.goalId,
              goals.map((g) => g.id),
            ),
          )
          .orderBy(
            performanceGoalUpdates.goalId,
            desc(performanceGoalUpdates.createdAt),
          )
          .execute()
      : [];
    const byGoal = new Map(latest.map((update) => [update.goalId, update]));

    return goals.map((goal) => {
      const update = byGoal.get(goal.id);
      const actual =
        update?.value === null || update?.value === undefined
          ? null
          : Number(update.value);
      const kpi = kpiOf(goal);
      return {
        ...goal,
        // A measured task's progress follows its latest figure, so it stays
        // right when the target changes.
        progress:
          kpi && actual !== null
            ? progressFor(kpi, actual)
            : (update?.progress ?? 0),
        kpi: kpiView(kpi, actual, goal.startDate, goal.dueDate),
      };
    });
  }

  /**
   * Measured tasks (KPIs) in a cycle, with each one's latest figure and
   * whether it's on track. For one person, or for a set of people (null for
   * the whole company), leaving out `except`. Defaults to the cycle running
   * today; the recent cycles come back too, to choose from.
   */
  async findKpis(
    companyId: string,
    options: {
      cycleId?: string;
      employeeIds: string[] | null;
      except?: string | null;
    },
  ) {
    const today = new Date().toISOString().slice(0, 10);
    const cycles = await this.db
      .select({
        id: performanceCycles.id,
        name: performanceCycles.name,
        startDate: performanceCycles.startDate,
        endDate: performanceCycles.endDate,
      })
      .from(performanceCycles)
      .where(eq(performanceCycles.companyId, companyId))
      .orderBy(desc(performanceCycles.startDate))
      .limit(12)
      .execute();
    const cycleId =
      options.cycleId ??
      cycles.find((c) => c.startDate <= today && c.endDate >= today)?.id ??
      cycles.find((c) => c.startDate <= today)?.id ??
      null;
    if (!cycleId || (options.employeeIds && !options.employeeIds.length)) {
      return { cycleId, cycles, tasks: [] };
    }

    const conditions = [
      eq(performanceGoals.companyId, companyId),
      eq(performanceGoals.cycleId, cycleId),
      eq(performanceGoals.isArchived, false),
      sql`${performanceGoals.kpiUnit} IS NOT NULL`,
      sql`${performanceGoals.status} <> 'draft'`,
    ];
    if (options.employeeIds) {
      conditions.push(anyOf(performanceGoals.employeeId, options.employeeIds));
    }
    if (options.except) {
      conditions.push(sql`${performanceGoals.employeeId} <> ${options.except}`);
    }

    const rows = await this.db
      .select({
        id: performanceGoals.id,
        sharedTaskId: performanceGoals.sharedTaskId,
        title: performanceGoals.title,
        startDate: performanceGoals.startDate,
        dueDate: performanceGoals.dueDate,
        status: performanceGoals.status,
        weight: performanceGoals.weight,
        visibility: performanceGoals.visibility,
        assignedBy: performanceGoals.assignedBy,
        objectiveId: performanceGoals.objectiveId,
        objectiveTitle: performanceObjectives.title,
        kpiUnit: performanceGoals.kpiUnit,
        kpiStart: performanceGoals.kpiStart,
        kpiTarget: performanceGoals.kpiTarget,
        kpiDirection: performanceGoals.kpiDirection,
        employeeId: employees.id,
        employee: sql<string>`CONCAT(${employees.firstName}, ' ', ${employees.lastName})`,
        avatarUrl: users.avatar,
        jobRoleName: jobRoles.title,
        departmentName: departments.name,
      })
      .from(performanceGoals)
      .innerJoin(employees, eq(employees.id, performanceGoals.employeeId))
      .leftJoin(users, eq(users.id, employees.userId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(
        performanceObjectives,
        eq(performanceObjectives.id, performanceGoals.objectiveId),
      )
      .where(and(...conditions))
      .orderBy(
        employees.firstName,
        employees.lastName,
        performanceGoals.dueDate,
      )
      .execute();

    return { cycleId, cycles, tasks: await this.withProgress(rows) };
  }

  /** Private comments are for managers and whoever wrote them. */
  private canSeePrivateComments(viewer: { role: string }) {
    return ['manager', 'hr_manager', 'admin', 'super_admin'].includes(
      viewer.role,
    );
  }

  async findOne(
    id: string,
    companyId: string,
    viewer?: { id: string; role: string },
  ) {
    const managerEmployee = alias(employees, 'manager_employee');
    const managerUser = alias(users, 'manager_user');
    const employeeUser = alias(users, 'employee_user');

    const [goal] = await this.db
      .select({
        id: performanceGoals.id,
        title: performanceGoals.title,
        description: performanceGoals.description,
        dueDate: performanceGoals.dueDate,
        startDate: performanceGoals.startDate,
        cycleId: performanceGoals.cycleId,
        cycleName: performanceCycles.name,
        weight: performanceGoals.weight,
        kpiUnit: performanceGoals.kpiUnit,
        kpiStart: performanceGoals.kpiStart,
        kpiTarget: performanceGoals.kpiTarget,
        kpiDirection: performanceGoals.kpiDirection,
        status: performanceGoals.status,
        isArchived: performanceGoals.isArchived,
        sharedTaskId: performanceGoals.sharedTaskId,
        objectiveId: performanceGoals.objectiveId,
        employeeGroupId: performanceGoals.employeeGroupId,
        visibility: performanceGoals.visibility,
        assignedBy: performanceGoals.assignedBy,
        avatarUrl: users.avatar,
        employee: sql<string>`CONCAT(${employeeUser.firstName}, ' ', ${employeeUser.lastName})`,
        employeeId: employees.id,
        departmentName: departments.name,
        departmentId: departments.id,
        office: companyLocations.name,
        isRecurring: performanceGoals.isRecurring,
        manager: sql<string>`COALESCE(CONCAT(${managerUser.firstName}, ' ', ${managerUser.lastName}), 'Super Admin')`,
      })
      .from(performanceGoals)
      .innerJoin(employees, eq(employees.id, performanceGoals.employeeId)) // employee
      .innerJoin(employeeUser, eq(employeeUser.id, employees.userId)) // employee → user
      .innerJoin(users, eq(users.id, employees.userId)) // assigned by user
      .leftJoin(
        managerEmployee as any,
        eq(managerEmployee.id, employees.managerId),
      )
      .leftJoin(managerUser as any, eq(managerUser.id, managerEmployee.userId))
      .innerJoin(
        performanceCycles,
        eq(performanceCycles.id, performanceGoals.cycleId),
      )
      .innerJoin(
        companyLocations,
        eq(companyLocations.id, employees.locationId),
      )
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .where(
        and(
          eq(performanceGoals.id, id),
          eq(performanceGoals.companyId, companyId),
        ),
      );

    if (!goal) {
      throw new NotFoundException('Goal not found');
    }

    // A team task has one thread, whichever copy someone posted on.
    const members = await this.sharedMembers(goal.sharedTaskId, companyId);
    const threadIds = members.length
      ? members.map((member) => member.goalId)
      : [id];

    const [updates, comments, attachments] = await Promise.all([
      this.db
        .select({
          id: performanceGoalUpdates.id,
          progress: performanceGoalUpdates.progress,
          value: performanceGoalUpdates.value,
          note: performanceGoalUpdates.note,
          createdAt: performanceGoalUpdates.createdAt,
          createdBy: performanceGoalUpdates.createdBy,
          createdByName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        })
        .from(performanceGoalUpdates)
        .innerJoin(users, eq(users.id, performanceGoalUpdates.createdBy))
        .where(eq(performanceGoalUpdates.goalId, id))
        .orderBy(desc(performanceGoalUpdates.createdAt)),

      this.db
        .select({
          id: goalComments.id,
          comment: goalComments.comment,
          isPrivate: goalComments.isPrivate,
          createdAt: goalComments.createdAt,
          createdBy: goalComments.authorId,
          createdByName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        })
        .from(goalComments)
        .innerJoin(users, eq(users.id, goalComments.authorId))
        .where(inArray(goalComments.goalId, threadIds)),

      this.db
        .select({
          id: goalAttachments.id,
          fileName: goalAttachments.fileName,
          createdAt: goalAttachments.createdAt,
          uploadedBy: goalAttachments.uploadedById,
          uploadedByName: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
          fileUrl: goalAttachments.fileUrl,
          comment: goalAttachments.comment,
        })
        .from(goalAttachments)
        .innerJoin(users, eq(users.id, goalAttachments.uploadedById))
        .where(inArray(goalAttachments.goalId, threadIds)),
    ]);

    const latestValue = updates[0]?.value;
    const actual =
      latestValue === null || latestValue === undefined
        ? null
        : Number(latestValue);
    const kpi = kpiOf(goal);
    return {
      ...goal,
      progress:
        kpi && actual !== null
          ? progressFor(kpi, actual)
          : (updates[0]?.progress ?? 0),
      kpi: kpiView(kpi, actual, goal.startDate, goal.dueDate),
      team: await this.teamOf(goal.sharedTaskId, goal.employeeGroupId, members),
      updates,
      comments:
        viewer && !this.canSeePrivateComments(viewer)
          ? comments.filter((c) => !c.isPrivate || c.createdBy === viewer.id)
          : comments,
      attachments,
    };
  }

  /** Everyone's copy of a team task. Empty for an ordinary task. */
  private sharedMembers(sharedTaskId: string | null, companyId: string) {
    if (!sharedTaskId) return Promise.resolve([]);
    return this.db
      .select({
        goalId: performanceGoals.id,
        employeeId: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
        avatarUrl: users.avatar,
        jobRole: jobRoles.title,
      })
      .from(performanceGoals)
      .innerJoin(employees, eq(employees.id, performanceGoals.employeeId))
      .leftJoin(users, eq(users.id, employees.userId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .where(
        and(
          eq(performanceGoals.sharedTaskId, sharedTaskId),
          eq(performanceGoals.companyId, companyId),
          eq(performanceGoals.isArchived, false),
        ),
      )
      .execute();
  }

  private async teamOf(
    sharedTaskId: string | null,
    groupId: string | null,
    members: Awaited<ReturnType<GoalsService['sharedMembers']>>,
  ) {
    if (!sharedTaskId) return null;
    const [group] = groupId
      ? await this.db
          .select({ name: groups.name })
          .from(groups)
          .where(eq(groups.id, groupId))
          .limit(1)
          .execute()
      : [];
    return {
      sharedTaskId,
      name: group?.name ?? null,
      members: members.map((member) => ({
        employeeId: member.employeeId,
        goalId: member.goalId,
        name: `${member.firstName} ${member.lastName}`.trim(),
        avatarUrl: member.avatarUrl ?? null,
        jobRole: member.jobRole ?? null,
      })),
    };
  }

  async getStatusCountForEmployee(companyId: string, employeeId: string) {
    const rows = await this.db
      .select({
        status: performanceGoals.status,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.companyId, companyId),
          eq(performanceGoals.employeeId, employeeId),
        ),
      )
      .groupBy(performanceGoals.status);

    // Normalize with zeros for any missing statuses your UI expects
    const counts = {
      published: 0,
      incomplete: 0,
      completed: 0,
      overdue: 0,
      archived: 0,
    } as Record<string, number>;

    for (const r of rows)
      counts[r.status as keyof typeof counts] = r.count ?? 0;

    return counts;
  }

  async getStatusCount(
    companyId: string,
    /** Only these people's tasks (a manager's team); null for all. */
    employeeIds: Set<string> | null = null,
  ) {
    const scope = employeeIds
      ? employeeIds.size
        ? inArray(performanceGoals.employeeId, [...employeeIds])
        : sql`false`
      : undefined;
    const rows = await this.db
      .select({
        status: performanceGoals.status,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(performanceGoals)
      .where(and(eq(performanceGoals.companyId, companyId), scope))
      .groupBy(performanceGoals.status);

    // Normalize with zeros for any missing statuses your UI expects
    const counts = {
      published: 0,
      incomplete: 0,
      completed: 0,
      overdue: 0,
      archived: 0,
    } as Record<string, number>;

    for (const r of rows)
      counts[r.status as keyof typeof counts] = r.count ?? 0;

    return counts;
  }

  async update(id: string, dto: UpdateGoalDto, user: User) {
    const [existing] = await this.db
      .select()
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.id, id),
          eq(performanceGoals.companyId, user.companyId),
        ),
      );

    if (!existing) {
      throw new NotFoundException(
        'Goal not found or not assigned to this user',
      );
    }

    // Fetch the most recent progress update
    const [latestUpdate] = await this.db
      .select()
      .from(performanceGoalUpdates)
      .where(eq(performanceGoalUpdates.goalId, id))
      .orderBy(desc(performanceGoalUpdates.createdAt))
      .limit(1);

    const latestProgress = latestUpdate?.progress ?? 0;

    if (latestProgress >= 100) {
      throw new BadRequestException('Cannot update a completed goal');
    }

    const manages = await this.managesOwner(user, existing.employeeId);
    const ownerEmployeeId = await this.scope.employeeIdOf(user);
    const isOwner = Boolean(
      ownerEmployeeId && ownerEmployeeId === existing.employeeId,
    );
    if (!manages && !isOwner) {
      throw new BadRequestException('You can’t edit this task.');
    }

    const changes: Record<string, unknown> = { ...dto };
    if (!manages) {
      // Owners edit the content; status and who it's for stay with their manager.
      delete changes.status;
      delete changes.employeeId;
      delete changes.groupId;
    } else if (
      changes.employeeId &&
      changes.employeeId !== existing.employeeId &&
      !(await this.managesOwner(user, changes.employeeId as string))
    ) {
      throw new BadRequestException(
        'You can only give a task to someone who reports to you.',
      );
    }
    delete changes.groupId; // not a column; group tasks are set on create
    delete changes.sharing;
    // The measure is what the task is judged by, so once it's agreed only
    // the manager changes it. Before then, the owner can still fix it.
    for (const key of ['kpiUnit', 'kpiStart', 'kpiTarget', 'kpiDirection']) {
      delete changes[key];
    }
    const settled = !['draft', 'pending_approval'].includes(
      existing.status ?? '',
    );
    if (manages || !settled) {
      Object.assign(changes, kpiColumns(dto, existing) ?? {});
    }
    await this.assertObjective(
      changes.objectiveId as string | undefined,
      user.companyId,
    );

    // "assignedBy" stays the person who assigned it.
    const patch: any = {
      ...changes,
      updatedAt: new Date(),
    };

    // If client sends null, normalize to undefined so drizzle doesn't null it
    if (Object.prototype.hasOwnProperty.call(dto as any, 'isRecurring')) {
      patch.isRecurring = (dto as any).isRecurring ?? false;
    }

    const [updated] = await this.db
      .update(performanceGoals)
      .set(patch)
      .where(
        and(
          eq(performanceGoals.id, id),
          eq(performanceGoals.companyId, user.companyId),
        ),
      )
      .returning();

    // A team task is one task: what it is and when it's due change for everyone.
    if (existing.sharedTaskId) {
      const shared = Object.fromEntries(
        [
          'title',
          'description',
          'startDate',
          'dueDate',
          'status',
          'weight',
          'isRecurring',
          'objectiveId',
          'kpiUnit',
          'kpiStart',
          'kpiTarget',
          'kpiDirection',
          'updatedAt',
        ]
          .filter((key) => patch[key] !== undefined)
          .map((key) => [key, patch[key]]),
      );
      await this.db
        .update(performanceGoals)
        .set(shared)
        .where(
          and(
            eq(performanceGoals.sharedTaskId, existing.sharedTaskId),
            eq(performanceGoals.companyId, user.companyId),
            eq(performanceGoals.isArchived, false),
          ),
        );
    }

    await this.auditService.logAction({
      action: 'update',
      entity: 'performance_goal',
      entityId: id,
      userId: user.id,
      details: `Updated performance goal: ${updated.title}`,
      changes: {
        ...dto,
        ...(Object.prototype.hasOwnProperty.call(dto as any, 'isRecurring')
          ? { isRecurring: patch.isRecurring }
          : {}),
      },
    });

    return updated;
  }

  async remove(id: string, user: User) {
    const role = (user as any).role ?? (user as any).userRole ?? null;

    // Only privileged roles can archive/delete goals
    const canArchive = [
      'super_admin',
      'admin',
      'hr_admin',
      'hr_manager',
    ].includes(role);

    if (!canArchive) {
      throw new BadRequestException('You are not allowed to delete goals.');
    }

    const [existing] = await this.db
      .select({
        id: performanceGoals.id,
        title: performanceGoals.title,
        isArchived: performanceGoals.isArchived,
        companyId: performanceGoals.companyId,
        sharedTaskId: performanceGoals.sharedTaskId,
      })
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.id, id),
          eq(performanceGoals.companyId, user.companyId),
        ),
      )
      .limit(1);

    if (!existing) {
      throw new NotFoundException('Goal not found');
    }

    if (existing.isArchived) {
      return { message: 'Goal is already archived' };
    }

    await this.db
      .update(performanceGoals)
      .set({
        isArchived: true,
        updatedAt: new Date(),
        assignedBy: user.id,
        status: 'archived',
      })
      .where(
        existing.sharedTaskId
          ? and(
              eq(performanceGoals.sharedTaskId, existing.sharedTaskId),
              eq(performanceGoals.companyId, user.companyId),
            )
          : eq(performanceGoals.id, id),
      )
      .execute();

    await this.auditService.logAction({
      action: 'archive',
      entity: 'performance_goal',
      entityId: id,
      userId: user.id,
      details: `Archived performance goal: ${existing.title}`,
    });

    return { message: 'Goal archived successfully' };
  }

  async publishGoalAndSubGoals(goalId: string, user: User) {
    // Step 1: Find the goal
    const goal = await this.db
      .select({
        id: performanceGoals.id,
        parentGoalId: performanceGoals.parentGoalId,
        employeeId: performanceGoals.employeeId,
        status: performanceGoals.status,
        sharedTaskId: performanceGoals.sharedTaskId,
      })
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.id, goalId),
          eq(performanceGoals.companyId, user.companyId),
        ),
      )
      .limit(1)
      .then((res) => res[0]);

    if (!goal) {
      throw new NotFoundException('Task not found');
    }
    // The owner can start a task they were given; one waiting for approval
    // needs their manager (or HR).
    const ownerStartsDraft =
      goal.status === 'draft' &&
      Boolean(goal.employeeId) &&
      (await this.scope.employeeIdOf(user)) === goal.employeeId;
    if (
      !ownerStartsDraft &&
      !(await this.managesOwner(user, goal.employeeId))
    ) {
      throw new BadRequestException(
        goal.status === 'pending_approval'
          ? 'This task needs your manager’s approval first.'
          : 'Only HR or this person’s manager can start their task.',
      );
    }

    // Step 2: Determine the groupId (parent or self)
    const groupId = goal.parentGoalId || goal.id;

    // Step 3: Update all goals in the group (parent + subgoals)
    await this.db
      .update(performanceGoals)
      .set({ status: 'active', updatedAt: new Date() })
      .where(
        and(
          eq(performanceGoals.companyId, user.companyId),
          or(
            eq(performanceGoals.id, groupId), // parent
            eq(performanceGoals.parentGoalId, groupId), // subgoals
            goal.sharedTaskId
              ? eq(performanceGoals.sharedTaskId, goal.sharedTaskId) // the team
              : undefined,
          ),
        ),
      );
  }

  async archiveForEmployee(goalId: string, employeeId: string, user: User) {
    // 1) Ensure the employee exists and belongs to the same company
    const [employee] = await this.db
      .select()
      .from(employees)
      .where(
        and(
          eq(employees.id, employeeId),
          eq(employees.companyId, user.companyId),
        ),
      );

    if (!employee) {
      throw new NotFoundException('Employee not found in company');
    }

    // 2) Ensure the goal exists and is assigned to this user
    const [existingGoal] = await this.db
      .select()
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.id, goalId),
          eq(performanceGoals.employeeId, employeeId),
          eq(performanceGoals.companyId, user.companyId),
        ),
      );

    if (!existingGoal) {
      throw new NotFoundException(
        'Goal not found or not assigned to this employee',
      );
    }

    if (existingGoal.isArchived) {
      throw new BadRequestException('Goal is already archived');
    }

    // HR, their manager, or the owner removing a task they added themselves.
    const ownTask =
      existingGoal.assignedBy === user.id &&
      (await this.scope.employeeIdOf(user)) === employeeId;
    if (!ownTask && !(await this.managesOwner(user, employeeId))) {
      throw new BadRequestException('You can’t archive this task.');
    }

    // 3) Check for activity (updates, comments, attachments)
    const [{ updatesCount }] = await this.db
      .select({ updatesCount: sql<number>`COUNT(*)::int` })
      .from(performanceGoalUpdates)
      .where(eq(performanceGoalUpdates.goalId, goalId));

    const [{ commentsCount }] = await this.db
      .select({ commentsCount: sql<number>`COUNT(*)::int` })
      .from(goalComments)
      .where(eq(goalComments.goalId, goalId));

    const [{ attachmentsCount }] = await this.db
      .select({ attachmentsCount: sql<number>`COUNT(*)::int` })
      .from(goalAttachments)
      .where(eq(goalAttachments.goalId, goalId));

    const hasActivity =
      (updatesCount ?? 0) > 0 ||
      (commentsCount ?? 0) > 0 ||
      (attachmentsCount ?? 0) > 0;

    if (hasActivity) {
      throw new BadRequestException('Goal has activity and cannot be deleted');
    }

    // 4) Archive the goal (no status restriction)
    await this.db
      .update(performanceGoals)
      .set({
        isArchived: true,
        status: 'archived', // keep if you want status to reflect archive
        updatedAt: new Date(),
      })
      .where(eq(performanceGoals.id, goalId))
      .execute();

    // 5) Audit log
    await this.auditService.logAction({
      action: 'archive',
      entity: 'performance_goal',
      entityId: goalId,
      userId: user.id,
      details: `Archived goal for employee ${employeeId}`,
    });

    // Return a hint your delete endpoint can use
    return {
      message: 'Goal archived for employee',
      activity: { updatesCount, commentsCount, attachmentsCount },
      deletable: !hasActivity,
    };
  }

  async approveGoal(goalId: string, user: User) {
    const isPrivileged = this.isHr(user);

    return await this.db.transaction(async (tx) => {
      const [goal] = await tx
        .select({
          id: performanceGoals.id,
          status: performanceGoals.status,
          employeeId: performanceGoals.employeeId, // currently typed string | null
          assignedAt: performanceGoals.assignedAt,
        })
        .from(performanceGoals)
        .where(
          and(
            eq(performanceGoals.id, goalId),
            eq(performanceGoals.companyId, user.companyId),
          ),
        )
        .limit(1);

      if (!goal) throw new NotFoundException('Goal not found');
      if (!goal.employeeId)
        throw new BadRequestException('Goal has no employee owner');

      // HR, or anyone above the owner in the reporting line.
      if (!isPrivileged) {
        if (goal.status !== 'pending_approval') {
          throw new BadRequestException(
            'Only tasks waiting for approval can be approved.',
          );
        }
        if (
          !(await this.decidesApproval(user, goal.employeeId, goal.assignedAt))
        ) {
          throw new BadRequestException(
            'Only their line manager or HR can approve this task.',
          );
        }
      }

      const [updated] = await tx
        .update(performanceGoals)
        .set({
          status: 'active', // or 'published' depending on your model
          updatedAt: new Date(),
        })
        .where(eq(performanceGoals.id, goalId))
        .returning({
          id: performanceGoals.id,
          status: performanceGoals.status,
          employeeId: performanceGoals.employeeId,
        });

      await this.auditService.logAction({
        action: 'approve',
        entity: 'performance_goal',
        entityId: goalId,
        userId: user.id,
        details: `Approved goal`,
        changes: { status: 'active' },
      });

      // Optional: notify employee "Goal approved"
      // await this.goalNotification.sendGoalApproved(...)

      return updated;
    });
  }

  async rejectGoal(goalId: string, reason: string, user: User) {
    if (!reason?.trim()) throw new BadRequestException('Reason is required.');

    return await this.db.transaction(async (tx) => {
      const [goal] = await tx
        .select({
          id: performanceGoals.id,
          status: performanceGoals.status,
          employeeId: performanceGoals.employeeId,
          isArchived: performanceGoals.isArchived,
          assignedAt: performanceGoals.assignedAt,
        })
        .from(performanceGoals)
        .where(
          and(
            eq(performanceGoals.id, goalId),
            eq(performanceGoals.companyId, user.companyId),
          ),
        )
        .limit(1);

      if (!goal || goal.isArchived)
        throw new NotFoundException('Goal not found.');
      if (goal.status !== 'pending_approval') {
        throw new BadRequestException(
          'Only pending approval goals can be rejected.',
        );
      }
      if (
        !goal.employeeId ||
        !(await this.decidesApproval(user, goal.employeeId, goal.assignedAt))
      ) {
        throw new BadRequestException(
          'Only their line manager or HR can reject this task.',
        );
      }

      // Store reason as a comment (or an update row)
      await tx.insert(goalComments).values({
        goalId,
        comment: `Rejected: ${reason}`,
        authorId: user.id,
        createdAt: new Date(),
      } as any);

      const [updated] = await tx
        .update(performanceGoals)
        .set({ status: 'archived', updatedAt: new Date() })
        .where(eq(performanceGoals.id, goalId))
        .returning({
          id: performanceGoals.id,
          status: performanceGoals.status,
        });

      await this.auditService.logAction({
        action: 'reject',
        entity: 'performance_goal',
        entityId: goalId,
        userId: user.id,
        details: `Rejected goal`,
        changes: { status: 'draft', reason },
      });

      return updated;
    });
  }
}
