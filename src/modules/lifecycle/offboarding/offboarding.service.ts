import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  aliasedTable,
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  or,
  sql,
} from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  departments,
  employees,
  jobRoles,
  termination_reasons,
  termination_types,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { assets } from 'src/modules/assets/schema/assets.schema';
import { AuditService } from 'src/modules/audit/audit.service';
import { SalesCentaService } from 'src/modules/integrations/salescenta/salescenta.service';
import {
  CURRENT_EMPLOYMENT_STATUSES,
  type EmploymentStatus,
  isLeaver,
} from 'src/modules/core/employees/employment-status';

import { AddOffboardingDetailsDto } from './dto/add-offboarding-details.dto';
import { CreateOffboardingBeginDto } from './dto/create-offboarding.dto';
import { AddOffboardingTaskDto } from './dto/offboarding-checklist.dto';
import { UpdateOffboardingDto } from './dto/update-offboarding.dto';
import { termination_checklist_items } from './schema/termination-checklist-items.schema';
import {
  employee_termination_checklist,
  termination_sessions,
} from './schema/termination-sessions.schema';

type Tx = Parameters<Parameters<db['transaction']>[0]>[0];
type Db = db | Tx;

/*
 * One offboarding ("termination session") per leaver:
 *
 * - pending: started, not yet confirmed. Nothing happens to the employee.
 * - in_progress: confirmed; tasks are being worked through.
 * - completed: every task done.
 *
 * Separately, the day after the last day (terminationDate) the employee
 * leaves: their status becomes resigned or terminated, their end date is
 * set and their sign-in stops working (appliedAt records it). That happens
 * whether or not the tasks are done; finishing the tasks early doesn't make
 * them leave early.
 */

/** Today's date where the companies are, yyyy-mm-dd. */
export const companyToday = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(now);

const dateOnly = (value: string) => value.slice(0, 10);

const addDays = (date: string, days: number) => {
  const d = new Date(`${dateOnly(date)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** Resignations and retirements are the leaver's choice; anything else isn't. */
export const leaverStatusFor = (terminationType: string | null | undefined) =>
  /resign|retire/i.test(terminationType ?? '')
    ? ('resigned' as const)
    : ('terminated' as const);

const CONFIRMED = ['in_progress', 'completed'];

@Injectable()
export class OffboardingService {
  private readonly logger = new Logger(OffboardingService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
    private readonly cache: CacheService,
    private readonly salescenta: SalesCentaService,
  ) {}

  // ---------------------------------------------------------------- starting

  /**
   * Starts an offboarding. With `checklistItemIds` it is confirmed at once
   * (one step); without, it waits as pending for addDetails (the old two
   * steps).
   */
  async begin(dto: CreateOffboardingBeginDto, user: User) {
    const session = await this.db.transaction(async (tx) => {
      const [employee] = await tx
        .select({ id: employees.id, status: employees.employmentStatus })
        .from(employees)
        .where(
          and(
            eq(employees.id, dto.employeeId),
            eq(employees.companyId, user.companyId),
          ),
        );
      if (!employee) throw new NotFoundException('Employee not found.');
      if (isLeaver(employee.status)) {
        throw new BadRequestException('This employee has already left.');
      }

      const [open] = await tx
        .select({ id: termination_sessions.id })
        .from(termination_sessions)
        .where(
          and(
            eq(termination_sessions.employeeId, dto.employeeId),
            isNull(termination_sessions.appliedAt),
          ),
        )
        .limit(1);
      if (open) {
        throw new BadRequestException(
          'An offboarding is already in progress for this employee.',
        );
      }

      await this.assertOptions(tx, user.companyId, dto);

      const [created] = await tx
        .insert(termination_sessions)
        .values({
          employeeId: dto.employeeId,
          companyId: user.companyId,
          terminationType: dto.terminationType,
          terminationReason: dto.terminationReason,
          terminationDate: dateOnly(dto.terminationDate),
          eligibleForRehire: dto.eligibleForRehire ?? true,
          notes: dto.notes?.trim() || null,
          status: 'pending',
          startedAt: new Date(),
        })
        .returning();

      if (dto.checklistItemIds) {
        await this.addChecklist(
          tx,
          created,
          dto.checklistItemIds,
          user.companyId,
        );
      }
      return created;
    });

    await this.auditService.logAction({
      action: 'create',
      entity: 'termination_session',
      entityId: session.id,
      userId: user.id,
      details: dto.checklistItemIds
        ? 'Offboarding started'
        : 'Offboarding begun (awaiting checklist)',
      changes: {
        employeeId: dto.employeeId,
        terminationType: dto.terminationType,
        terminationReason: dto.terminationReason,
        terminationDate: dto.terminationDate,
        eligibleForRehire: dto.eligibleForRehire ?? true,
        checklistItemIds: dto.checklistItemIds,
      },
    });

    await this.applyIfDue(session.id, user.id);
    if (dateOnly(session.terminationDate) >= companyToday()) {
      // Their manager hears what SalesCenta work is coming their way.
      void this.salescenta.headsUp(
        user.companyId,
        dto.employeeId,
        `${dateOnly(session.terminationDate)}T12:00:00Z`,
      );
    }
    return session;
  }

  /** Confirms a pending offboarding with its checklist and a note. */
  async addDetails(
    sessionId: string,
    dto: AddOffboardingDetailsDto,
    user: User,
  ) {
    const count = await this.db.transaction(async (tx) => {
      const session = await this.sessionFor(tx, sessionId, user.companyId);
      if (session.status !== 'pending') {
        throw new BadRequestException('This offboarding has already started.');
      }
      const added = await this.addChecklist(
        tx,
        session,
        dto.checklistItemIds,
        user.companyId,
      );
      if (typeof dto.notes === 'string' && dto.notes.trim()) {
        await tx
          .update(termination_sessions)
          .set({ notes: dto.notes.trim() })
          .where(eq(termination_sessions.id, sessionId));
      }
      return added;
    });

    await this.auditService.logAction({
      action: 'update',
      entity: 'termination_session',
      entityId: sessionId,
      userId: user.id,
      details: 'Offboarding details added (checklist & notes)',
      changes: {
        checklistItemIds: dto.checklistItemIds,
        hasNotes: !!dto.notes,
      },
    });

    await this.applyIfDue(sessionId, user.id);
    return { sessionId, checklistCount: count };
  }

  /**
   * Copies the chosen checklist templates onto the session and confirms it.
   * An asset-return template becomes one task per asset the person holds.
   */
  private async addChecklist(
    tx: Tx,
    session: typeof termination_sessions.$inferSelect,
    checklistItemIds: string[],
    companyId: string,
  ) {
    const templates = checklistItemIds.length
      ? await tx
          .select()
          .from(termination_checklist_items)
          .where(
            and(
              inArray(termination_checklist_items.id, checklistItemIds),
              or(
                eq(termination_checklist_items.companyId, companyId),
                eq(termination_checklist_items.isGlobal, true),
              ),
            ),
          )
          .orderBy(asc(termination_checklist_items.order))
      : [];
    if (templates.length !== new Set(checklistItemIds).size) {
      throw new BadRequestException('One or more checklist items are invalid.');
    }

    const held = templates.some((t) => t.isAssetReturnStep)
      ? await tx
          .select({
            id: assets.id,
            name: assets.name,
            internalId: assets.internalId,
          })
          .from(assets)
          .where(eq(assets.employeeId, session.employeeId))
      : [];

    let order = 0;
    const rows = templates.flatMap((item) =>
      item.isAssetReturnStep
        ? held.map((asset) => ({
            sessionId: session.id,
            name: `Return: ${asset.name}`,
            description: `Return assigned asset: ${asset.name} (${asset.internalId})`,
            isAssetReturnStep: true,
            assignee: item.assignee,
            assetId: asset.id,
            dueOffsetDays: item.dueOffsetDays,
            order: ++order,
          }))
        : [
            {
              sessionId: session.id,
              name: item.name,
              description: item.description,
              isAssetReturnStep: false,
              assignee: item.assignee,
              dueOffsetDays: item.dueOffsetDays,
              order: ++order,
            },
          ],
    );

    if (rows.length) {
      await tx.insert(employee_termination_checklist).values(rows);
    }
    await tx
      .update(termination_sessions)
      .set(
        rows.length
          ? { status: 'in_progress', completedAt: null }
          : { status: 'completed', completedAt: new Date() },
      )
      .where(eq(termination_sessions.id, session.id));
    return rows.length;
  }

  /** Type and reason must be the company's own or shared defaults. */
  private async assertOptions(
    tx: Db,
    companyId: string,
    dto: { terminationType?: string; terminationReason?: string },
  ) {
    if (dto.terminationType) {
      const [type] = await tx
        .select({ id: termination_types.id })
        .from(termination_types)
        .where(
          and(
            eq(termination_types.id, dto.terminationType),
            or(
              eq(termination_types.companyId, companyId),
              eq(termination_types.isGlobal, true),
            ),
          ),
        );
      if (!type) throw new BadRequestException('Unknown termination type.');
    }
    if (dto.terminationReason) {
      const [reason] = await tx
        .select({ id: termination_reasons.id })
        .from(termination_reasons)
        .where(
          and(
            eq(termination_reasons.id, dto.terminationReason),
            or(
              eq(termination_reasons.companyId, companyId),
              eq(termination_reasons.isGlobal, true),
            ),
          ),
        );
      if (!reason) throw new BadRequestException('Unknown termination reason.');
    }
  }

  // ---------------------------------------------------------------- reading

  /** The company's offboardings, newest first, with each one's progress. */
  async findAll(companyId: string) {
    const sessions = await this.db
      .select({
        id: termination_sessions.id,
        status: termination_sessions.status,
        terminationDate: termination_sessions.terminationDate,
        startedAt: termination_sessions.startedAt,
        appliedAt: termination_sessions.appliedAt,
        employeeId: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
        avatarUrl: users.avatar,
        jobRole: jobRoles.title,
        department: departments.name,
        terminationType: termination_types.name,
        terminationReason: termination_reasons.name,
      })
      .from(termination_sessions)
      .innerJoin(employees, eq(employees.id, termination_sessions.employeeId))
      .leftJoin(users, eq(users.id, employees.userId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(
        termination_types,
        eq(termination_types.id, termination_sessions.terminationType),
      )
      .leftJoin(
        termination_reasons,
        eq(termination_reasons.id, termination_sessions.terminationReason),
      )
      .where(eq(termination_sessions.companyId, companyId))
      .orderBy(desc(termination_sessions.startedAt));

    const items = await this.db
      .select({
        sessionId: employee_termination_checklist.sessionId,
        id: employee_termination_checklist.id,
        name: employee_termination_checklist.name,
        completed: employee_termination_checklist.completed,
      })
      .from(employee_termination_checklist)
      .innerJoin(
        termination_sessions,
        eq(termination_sessions.id, employee_termination_checklist.sessionId),
      )
      .where(eq(termination_sessions.companyId, companyId))
      .orderBy(asc(employee_termination_checklist.order));

    const bySession = new Map<
      string,
      { id: string; name: string; completed: boolean }[]
    >();
    for (const item of items) {
      const list = bySession.get(item.sessionId) ?? [];
      list.push({
        id: item.id,
        name: item.name,
        completed: item.completed ?? false,
      });
      bySession.set(item.sessionId, list);
    }

    return sessions.map((session) => {
      const checklist = bySession.get(session.id) ?? [];
      const completed = checklist.filter((i) => i.completed).length;
      return {
        id: session.id,
        // The session id is not the employee id; anything fetching that
        // person's records needs this rather than the session's own key.
        employeeId: session.employeeId,
        employeeName: `${session.firstName} ${session.lastName}`,
        avatarUrl: session.avatarUrl ?? null,
        jobRole: session.jobRole || null,
        department: session.department || null,
        terminationType: session.terminationType || null,
        terminationReason: session.terminationReason || null,
        terminationDate: session.terminationDate,
        startedAt: session.startedAt,
        /** True once they have left (the day after their last day). */
        left: session.appliedAt !== null,
        status: session.status,
        checklist,
        progress: {
          completed,
          total: checklist.length,
          percent: checklist.length
            ? Math.round((completed / checklist.length) * 100)
            : 0,
        },
      };
    });
  }

  /** Everything the offboarding page shows for one leaver. */
  async findOne(id: string, companyId: string) {
    const manager = aliasedTable(employees, 'manager');
    const [row] = await this.db
      .select({
        session: termination_sessions,
        terminationType: termination_types.name,
        terminationReason: termination_reasons.name,
        employee: {
          id: employees.id,
          firstName: employees.firstName,
          lastName: employees.lastName,
          employeeNumber: employees.employeeNumber,
          email: employees.email,
          employmentStatus: employees.employmentStatus,
          employmentStartDate: employees.employmentStartDate,
          employmentEndDate: employees.employmentEndDate,
        },
        avatarUrl: users.avatar,
        jobRole: jobRoles.title,
        department: departments.name,
        managerId: manager.id,
        managerFirstName: manager.firstName,
        managerLastName: manager.lastName,
      })
      .from(termination_sessions)
      .innerJoin(employees, eq(employees.id, termination_sessions.employeeId))
      .leftJoin(users, eq(users.id, employees.userId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(manager, eq(manager.id, employees.managerId))
      .leftJoin(
        termination_types,
        eq(termination_types.id, termination_sessions.terminationType),
      )
      .leftJoin(
        termination_reasons,
        eq(termination_reasons.id, termination_sessions.terminationReason),
      )
      .where(
        and(
          eq(termination_sessions.id, id),
          eq(termination_sessions.companyId, companyId),
        ),
      );
    if (!row) throw new NotFoundException('Offboarding not found.');

    const { session } = row;
    const [items, reports] = await Promise.all([
      this.db
        .select({
          item: employee_termination_checklist,
          byFirstName: users.firstName,
          byLastName: users.lastName,
        })
        .from(employee_termination_checklist)
        .leftJoin(
          users,
          eq(users.id, employee_termination_checklist.completedBy),
        )
        .where(eq(employee_termination_checklist.sessionId, id))
        .orderBy(
          asc(employee_termination_checklist.order),
          asc(employee_termination_checklist.createdAt),
        ),
      this.db
        .select({
          id: employees.id,
          firstName: employees.firstName,
          lastName: employees.lastName,
          jobRole: jobRoles.title,
        })
        .from(employees)
        .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
        .where(
          and(
            eq(employees.managerId, session.employeeId),
            inArray(employees.employmentStatus, [
              ...CURRENT_EMPLOYMENT_STATUSES,
            ]),
          ),
        )
        .orderBy(asc(employees.firstName)),
    ]);

    const checklist = items.map(({ item, byFirstName, byLastName }) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      assignee: item.assignee,
      isAssetReturnStep: item.isAssetReturnStep ?? false,
      assetId: item.assetId,
      dueOffsetDays: item.dueOffsetDays,
      dueDate: addDays(session.terminationDate, item.dueOffsetDays ?? 0),
      completed: item.completed ?? false,
      completedAt: item.completedAt,
      completedBy:
        item.completedBy && byFirstName
          ? {
              id: item.completedBy,
              name: `${byFirstName} ${byLastName ?? ''}`.trim(),
            }
          : null,
    }));
    const done = checklist.filter((i) => i.completed).length;

    return {
      id: session.id,
      status: session.status,
      terminationTypeId: session.terminationType,
      terminationType: row.terminationType,
      terminationReasonId: session.terminationReason,
      terminationReason: row.terminationReason,
      terminationDate: dateOnly(session.terminationDate),
      eligibleForRehire: session.eligibleForRehire ?? true,
      notes: session.notes,
      startedAt: session.startedAt,
      completedAt: session.completedAt,
      leftAt: session.appliedAt,
      /** The status they get when they leave. */
      leaverStatus: leaverStatusFor(row.terminationType),
      employee: {
        ...row.employee,
        name: `${row.employee.firstName} ${row.employee.lastName}`.trim(),
        avatarUrl: row.avatarUrl ?? null,
        jobRole: row.jobRole,
        department: row.department,
        manager: row.managerId
          ? {
              id: row.managerId,
              name: `${row.managerFirstName} ${row.managerLastName}`.trim(),
            }
          : null,
      },
      directReports: reports.map((r) => ({
        id: r.id,
        name: `${r.firstName} ${r.lastName}`.trim(),
        jobRole: r.jobRole,
      })),
      checklist,
      progress: {
        completed: done,
        total: checklist.length,
        percent: checklist.length
          ? Math.round((done / checklist.length) * 100)
          : 0,
      },
    };
  }

  /** The person's latest offboarding (the old two-step page reads this). */
  async findByEmployeeId(employeeId: string, companyId: string) {
    const [session] = await this.db
      .select({
        id: termination_sessions.id,
        employeeId: termination_sessions.employeeId,
        companyId: termination_sessions.companyId,
        terminationType: termination_types.name,
        terminationReason: termination_reasons.name,
        terminationDate: termination_sessions.terminationDate,
        eligibleForRehire: termination_sessions.eligibleForRehire,
        status: termination_sessions.status,
        startedAt: termination_sessions.startedAt,
        completedAt: termination_sessions.completedAt,
        appliedAt: termination_sessions.appliedAt,
        notes: termination_sessions.notes,
        employeeName: sql<string>`CONCAT(${employees.firstName}, ' ', ${employees.lastName})`,
      })
      .from(termination_sessions)
      .innerJoin(employees, eq(employees.id, termination_sessions.employeeId))
      .leftJoin(
        termination_types,
        eq(termination_types.id, termination_sessions.terminationType),
      )
      .leftJoin(
        termination_reasons,
        eq(termination_reasons.id, termination_sessions.terminationReason),
      )
      .where(
        and(
          eq(termination_sessions.employeeId, employeeId),
          eq(termination_sessions.companyId, companyId),
        ),
      )
      .orderBy(desc(termination_sessions.startedAt))
      .limit(1);

    if (!session) {
      throw new BadRequestException(
        'Termination session not found for employee',
      );
    }
    return session;
  }

  /** The offboarding still open for someone, or null. For their profile. */
  async findOpenForEmployee(employeeId: string, companyId: string) {
    const [session] = await this.db
      .select({
        id: termination_sessions.id,
        status: termination_sessions.status,
        terminationDate: termination_sessions.terminationDate,
      })
      .from(termination_sessions)
      .where(
        and(
          eq(termination_sessions.employeeId, employeeId),
          eq(termination_sessions.companyId, companyId),
          isNull(termination_sessions.appliedAt),
        ),
      )
      .orderBy(desc(termination_sessions.startedAt))
      .limit(1);
    return session ?? null;
  }

  // ---------------------------------------------------------------- changing

  /** Type, reason, last day, rehire, notes. Not who is leaving. */
  async update(id: string, dto: UpdateOffboardingDto, user: User) {
    const session = await this.sessionFor(this.db, id, user.companyId);
    await this.assertOptions(this.db, user.companyId, dto);

    const changes = {
      ...(dto.terminationType !== undefined && {
        terminationType: dto.terminationType,
      }),
      ...(dto.terminationReason !== undefined && {
        terminationReason: dto.terminationReason,
      }),
      ...(dto.terminationDate !== undefined && {
        terminationDate: dateOnly(dto.terminationDate),
      }),
      ...(dto.eligibleForRehire !== undefined && {
        eligibleForRehire: dto.eligibleForRehire,
      }),
      ...(dto.notes !== undefined && { notes: dto.notes.trim() || null }),
    };
    if (!Object.keys(changes).length) return session;

    const [updated] = await this.db
      .update(termination_sessions)
      .set(changes)
      .where(eq(termination_sessions.id, id))
      .returning();

    // Already left: keep their record in step with the new details.
    if (
      session.appliedAt &&
      (changes.terminationDate || changes.terminationType)
    ) {
      const [type] = await this.db
        .select({ name: termination_types.name })
        .from(termination_types)
        .where(eq(termination_types.id, updated.terminationType!));
      await this.db
        .update(employees)
        .set({
          employmentEndDate: new Date(
            `${dateOnly(updated.terminationDate)}T00:00:00Z`,
          ),
          employmentStatus: leaverStatusFor(type?.name),
        })
        .where(eq(employees.id, session.employeeId));
      await this.forgetEmployee(user.companyId, session.employeeId);
    }

    await this.auditService.logAction({
      action: 'update',
      entity: 'termination_session',
      entityId: id,
      userId: user.id,
      details: 'Offboarding details changed',
      changes,
    });

    await this.applyIfDue(id, user.id);
    return updated;
  }

  /** Ticks or unticks a task. Finishing them all completes the offboarding. */
  async setTask(itemId: string, completed: boolean, user: User) {
    const [row] = await this.db
      .select({
        sessionId: employee_termination_checklist.sessionId,
        status: termination_sessions.status,
      })
      .from(employee_termination_checklist)
      .innerJoin(
        termination_sessions,
        eq(termination_sessions.id, employee_termination_checklist.sessionId),
      )
      .where(
        and(
          eq(employee_termination_checklist.id, itemId),
          eq(termination_sessions.companyId, user.companyId),
        ),
      );
    if (!row) throw new NotFoundException('Checklist item not found');
    if (row.status === 'pending') {
      throw new BadRequestException('Confirm this offboarding first.');
    }

    await this.db
      .update(employee_termination_checklist)
      .set(
        completed
          ? { completed: true, completedAt: new Date(), completedBy: user.id }
          : { completed: false, completedAt: null, completedBy: null },
      )
      .where(eq(employee_termination_checklist.id, itemId));
    const sessionCompleted = await this.syncProgress(row.sessionId);

    await this.auditService.logAction({
      action: 'update',
      entity: 'termination_checklist_item',
      entityId: itemId,
      userId: user.id,
      details: completed
        ? 'Checklist item marked as completed'
        : 'Checklist item marked as not done',
      changes: { checklistItemId: itemId, completed },
    });
    return { id: itemId, completed, sessionCompleted };
  }

  /** Marks a task done (managers' task list and the old endpoint use this). */
  async updateChecklist(checklistItemId: string, user: User) {
    const { sessionCompleted } = await this.setTask(
      checklistItemId,
      true,
      user,
    );
    return { message: 'Checklist item marked as completed', sessionCompleted };
  }

  /** Adds a one-off task to someone's offboarding. */
  async addTask(sessionId: string, dto: AddOffboardingTaskDto, user: User) {
    const session = await this.sessionFor(this.db, sessionId, user.companyId);
    if (session.status === 'pending') {
      throw new BadRequestException('Confirm this offboarding first.');
    }
    const [last] = await this.db
      .select({ order: employee_termination_checklist.order })
      .from(employee_termination_checklist)
      .where(eq(employee_termination_checklist.sessionId, sessionId))
      .orderBy(desc(employee_termination_checklist.order))
      .limit(1);
    const [task] = await this.db
      .insert(employee_termination_checklist)
      .values({
        sessionId,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        assignee: dto.assignee ?? 'hr',
        dueOffsetDays: dto.dueOffsetDays ?? null,
        isAssetReturnStep: false,
        order: (last?.order ?? 0) + 1,
      })
      .returning();
    await this.syncProgress(sessionId);

    await this.auditService.logAction({
      action: 'create',
      entity: 'termination_checklist_item',
      entityId: task.id,
      userId: user.id,
      details: `Offboarding task added: ${task.name}`,
      changes: { sessionId, ...dto },
    });
    return task;
  }

  async removeTask(sessionId: string, itemId: string, user: User) {
    await this.sessionFor(this.db, sessionId, user.companyId);
    const [removed] = await this.db
      .delete(employee_termination_checklist)
      .where(
        and(
          eq(employee_termination_checklist.id, itemId),
          eq(employee_termination_checklist.sessionId, sessionId),
        ),
      )
      .returning();
    if (!removed) throw new NotFoundException('Checklist item not found');
    await this.syncProgress(sessionId);

    await this.auditService.logAction({
      action: 'delete',
      entity: 'termination_checklist_item',
      entityId: itemId,
      userId: user.id,
      details: `Offboarding task removed: ${removed.name}`,
      changes: { sessionId },
    });
    return { id: itemId, deleted: true };
  }

  /** Completed when every task is done; back in progress when one isn't. */
  private async syncProgress(sessionId: string) {
    const [counts] = await this.db
      .select({
        total: sql<number>`count(*)::int`,
        done: sql<number>`count(*) filter (where ${employee_termination_checklist.completed})::int`,
      })
      .from(employee_termination_checklist)
      .where(eq(employee_termination_checklist.sessionId, sessionId));
    const allDone = counts.done === counts.total;
    const [session] = await this.db
      .select({ status: termination_sessions.status })
      .from(termination_sessions)
      .where(eq(termination_sessions.id, sessionId));
    if (allDone && session.status !== 'completed') {
      await this.db
        .update(termination_sessions)
        .set({ status: 'completed', completedAt: new Date() })
        .where(eq(termination_sessions.id, sessionId));
    } else if (!allDone && session.status === 'completed') {
      await this.db
        .update(termination_sessions)
        .set({ status: 'in_progress', completedAt: null })
        .where(eq(termination_sessions.id, sessionId));
    }
    return allDone;
  }

  /**
   * Calls off an offboarding before the person has left. Afterwards it's
   * part of their record; change their status from their profile instead.
   */
  async cancel(sessionId: string, user: User) {
    return this.db.transaction(async (tx) => {
      const session = await this.sessionFor(tx, sessionId, user.companyId);
      if (session.appliedAt) {
        throw new BadRequestException(
          'They have already left, so this can no longer be cancelled.',
        );
      }

      await this.auditService.logAction({
        action: 'delete',
        entity: 'termination_session',
        entityId: sessionId,
        userId: user.id,
        details: 'Offboarding cancelled',
        changes: { session },
      });

      await tx
        .delete(employee_termination_checklist)
        .where(eq(employee_termination_checklist.sessionId, sessionId));
      await tx
        .delete(termination_sessions)
        .where(eq(termination_sessions.id, sessionId));
      return { deleted: true, sessionId };
    });
  }

  async remove(id: string, user: User) {
    await this.sessionFor(this.db, id, user.companyId);
    await this.db
      .delete(termination_sessions)
      .where(eq(termination_sessions.id, id));

    await this.auditService.logAction({
      action: 'delete',
      entity: 'termination_session',
      entityId: id,
      userId: user.id,
      details: 'Offboarding session deleted',
      changes: { sessionId: id },
    });
    return { message: 'Session deleted' };
  }

  // ---------------------------------------------------------------- leaving

  /**
   * Everyone whose last day has passed leaves: the daily job calls this.
   * Returns how many left.
   */
  async applyDueLeavers(now = new Date()) {
    const due = await this.db
      .select({ id: termination_sessions.id })
      .from(termination_sessions)
      .where(
        and(
          isNull(termination_sessions.appliedAt),
          inArray(termination_sessions.status, CONFIRMED),
          sql`left(${termination_sessions.terminationDate}, 10) < ${companyToday(now)}`,
        ),
      );
    let left = 0;
    for (const { id } of due) {
      try {
        if (await this.applyLeave(id, null)) left++;
      } catch (error) {
        this.logger.error({ sessionId: id, error }, 'Could not apply a leaver');
      }
    }
    return left;
  }

  /** Applies straight away when the last day is already past. */
  private async applyIfDue(sessionId: string, userId: string) {
    const [session] = await this.db
      .select({
        terminationDate: termination_sessions.terminationDate,
        status: termination_sessions.status,
        appliedAt: termination_sessions.appliedAt,
      })
      .from(termination_sessions)
      .where(eq(termination_sessions.id, sessionId));
    if (
      session &&
      !session.appliedAt &&
      CONFIRMED.includes(session.status ?? '') &&
      dateOnly(session.terminationDate) < companyToday()
    ) {
      await this.applyLeave(sessionId, userId);
    }
  }

  /**
   * The person leaves: resigned or terminated, with their last day as the
   * end date. Their sign-in stops working from here (see PrimaryGuard).
   */
  private async applyLeave(sessionId: string, userId: string | null) {
    const result = await this.db.transaction(async (tx) => {
      const [session] = await tx
        .select({
          id: termination_sessions.id,
          companyId: termination_sessions.companyId,
          employeeId: termination_sessions.employeeId,
          terminationDate: termination_sessions.terminationDate,
          appliedAt: termination_sessions.appliedAt,
          type: termination_types.name,
          employeeStatus: employees.employmentStatus,
        })
        .from(termination_sessions)
        .innerJoin(employees, eq(employees.id, termination_sessions.employeeId))
        .leftJoin(
          termination_types,
          eq(termination_types.id, termination_sessions.terminationType),
        )
        .where(eq(termination_sessions.id, sessionId))
        .for('update', { of: termination_sessions });
      if (!session || session.appliedAt) return null;

      const status: EmploymentStatus = isLeaver(session.employeeStatus)
        ? session.employeeStatus
        : leaverStatusFor(session.type);
      await tx
        .update(employees)
        .set({
          employmentStatus: status,
          employmentEndDate: new Date(
            `${dateOnly(session.terminationDate)}T00:00:00Z`,
          ),
        })
        .where(eq(employees.id, session.employeeId));
      await tx
        .update(termination_sessions)
        .set({ appliedAt: new Date() })
        .where(eq(termination_sessions.id, sessionId));
      // SalesCenta access ends with it: queued in this transaction, so the
      // change can't be lost if the backend stops before sending it.
      const outboxId = await this.salescenta.queueLeave(
        tx as unknown as db,
        session.companyId,
        session.employeeId,
      );
      return { ...session, status, outboxId };
    });
    if (!result) return false;

    if (result.outboxId) await this.salescenta.dispatch(result.outboxId);

    await this.forgetEmployee(result.companyId, result.employeeId);
    await this.auditService.logAction({
      action: 'update',
      entity: 'employee',
      entityId: result.employeeId,
      userId,
      details: `Left the company (${result.status}); last day ${dateOnly(result.terminationDate)}`,
      changes: {
        sessionId,
        employmentStatus: result.status,
        employmentEndDate: dateOnly(result.terminationDate),
      },
    });
    return true;
  }

  // ---------------------------------------------------------------- helpers

  /** The company's own session, or a 404. */
  private async sessionFor(tx: Db, id: string, companyId: string) {
    const [session] = await tx
      .select()
      .from(termination_sessions)
      .where(
        and(
          eq(termination_sessions.id, id),
          eq(termination_sessions.companyId, companyId),
        ),
      );
    if (!session) throw new NotFoundException('Offboarding not found.');
    return session;
  }

  /** Employee lists, cards and profiles are cached; drop this person's. */
  private async forgetEmployee(companyId: string, employeeId: string) {
    await this.cache.bumpCompanyVersion(companyId);
    await this.cache.invalidateTags([
      `employee:${employeeId}`,
      'employees:list',
      'employees:summary',
    ]);
  }
}
