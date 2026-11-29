import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, inArray, isNotNull, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import { CacheService } from 'src/common/cache/cache.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companyRoles, employees, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { LEAVER_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';

import { performanceGoals } from '../goals/schema/performance-goals.schema';
import { AskForFeedbackDto, GiveFeedbackDto } from './dto/quick-feedback.dto';
import { FeedbackService } from './feedback.service';
import { feedbackRequests } from './schema/performance-feedback-requests.schema';
import { feedbackViewers } from './schema/performance-feedback-viewers.schema';
import { performanceFeedback } from './schema/performance-feedback.schema';

/** Roles that read all feedback, as on the feedback pages. */
const HR_ROLES = ['super_admin', 'admin', 'hr_manager', 'hr'];
/** Where a push opens a task in the app. */
const TASK_SCREEN = '/screens/dashboard/performance/goal-details';

const isLeaver = (status: string | null | undefined) =>
  (LEAVER_EMPLOYMENT_STATUSES as readonly string[]).includes(status ?? '');

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- aliases of employees lose their column types
const nameSql = (table: any) =>
  sql<string>`trim(concat(${table.firstName}, ' ', ${table.lastName}))`;

/**
 * Feedback at any time, not only through review forms: a quick message to a
 * colleague, usually about a task; asking colleagues for it; and a nudge to
 * a manager when someone finishes a task. The company's feedback settings
 * (who may give what kind, anonymity, office and department limits) apply.
 */
@Injectable()
export class ContinuousFeedbackService {
  private readonly logger = new Logger(ContinuousFeedbackService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly feedback: FeedbackService,
    private readonly scope: TeamScopeService,
    private readonly pusher: PusherService,
    private readonly push: PushNotificationService,
    private readonly audit: AuditService,
    private readonly cache: CacheService,
  ) {}

  /** Gives quick feedback, or answers a request for it. */
  async give(dto: GiveFeedbackDto, user: User) {
    const { companyId } = user;
    const me = await this.scope.employeeIdOf(user);

    const request = dto.requestId
      ? await this.pendingRequestFor(dto.requestId, me, companyId)
      : null;
    const recipientId = request?.subjectId ?? dto.recipientId;
    if (!recipientId) throw new BadRequestException('Choose who it’s for.');
    if (recipientId === me) {
      throw new BadRequestException(
        'Feedback is for someone else. Use a self-assessment for your own work.',
      );
    }

    const lines = await this.scope.allLines(companyId);
    const recipient = lines.find((line) => line.id === recipientId);
    if (!recipient) throw new NotFoundException('Employee not found.');
    if (isLeaver(recipient.employmentStatus)) {
      throw new BadRequestException('They’ve left the company.');
    }
    const goalId = await this.taskOf(
      dto.goalId ?? request?.goalId ?? null,
      recipientId,
      companyId,
    );

    // Their manager, them to their manager, or colleagues.
    const mine = lines.find((line) => line.id === me);
    const type =
      me && recipient.managerId === me
        ? 'manager_to_employee'
        : mine?.managerId && mine.managerId === recipientId
          ? 'employee_to_manager'
          : 'peer';
    const isAnonymous = dto.isAnonymous ?? false;
    // Being a manager means having people under you, whatever the role.
    const asRole =
      type === 'manager_to_employee' && !HR_ROLES.includes(user.role)
        ? 'manager'
        : user.role;
    await this.feedback.assertAllowed(
      { recipientId, type, isAnonymous },
      { ...user, role: asRole as User['role'] },
    );

    const [created] = await this.db
      .insert(performanceFeedback)
      .values({
        companyId,
        senderId: user.id,
        recipientId,
        type,
        isAnonymous,
        body: dto.body.trim(),
        kind: dto.kind ?? 'praise',
        goalId,
      })
      .returning();

    const viewerIds = await this.feedback.resolveViewerIds(
      dto.shareScope ?? 'person_managers',
      recipientId,
    );
    if (viewerIds.length) {
      await this.db
        .insert(feedbackViewers)
        .values(
          viewerIds.map((userId) => ({ feedbackId: created.id, userId })),
        );
    }

    if (request) {
      await this.db
        .update(feedbackRequests)
        .set({
          status: 'given',
          feedbackId: created.id,
          answeredAt: new Date(),
        })
        .where(eq(feedbackRequests.id, request.id));
    }

    await this.audit.logAction({
      action: 'create',
      entity: 'feedback',
      entityId: created.id,
      userId: user.id,
      details: 'Quick feedback given',
      changes: { recipientId, type, goalId, isAnonymous, kind: created.kind },
    });
    await this.cache.bumpCompanyVersion(companyId);

    const [sender, task] = await Promise.all([
      this.firstNameOfUser(user.id),
      goalId ? this.taskTitle(goalId) : null,
    ]);
    const who = isAnonymous ? 'Someone' : (sender ?? 'Someone');
    await this.tell(companyId, recipientId, {
      title: 'New feedback',
      body: task
        ? `${who} gave you feedback on “${task}”.`
        : `${who} gave you feedback.`,
      type: 'feedback',
      goalId,
    });

    return created;
  }

  /**
   * Feedback on a task (every copy of a team task) that this user may read,
   * with requests about it: those waiting on them, and theirs.
   */
  async forTask(goalId: string, user: User) {
    const { companyId } = user;
    const [goal] = await this.db
      .select({
        id: performanceGoals.id,
        sharedTaskId: performanceGoals.sharedTaskId,
      })
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.id, goalId),
          eq(performanceGoals.companyId, companyId),
        ),
      );
    if (!goal) throw new NotFoundException('Task not found.');
    const ids = goal.sharedTaskId
      ? (
          await this.db
            .select({ id: performanceGoals.id })
            .from(performanceGoals)
            .where(
              and(
                eq(performanceGoals.sharedTaskId, goal.sharedTaskId),
                eq(performanceGoals.companyId, companyId),
              ),
            )
        ).map((row) => row.id)
      : [goal.id];

    const recipient = alias(employees, 'recipient');
    const rows = await this.db
      .select({
        id: performanceFeedback.id,
        body: performanceFeedback.body,
        kind: performanceFeedback.kind,
        createdAt: performanceFeedback.createdAt,
        isAnonymous: performanceFeedback.isAnonymous,
        senderId: performanceFeedback.senderId,
        senderName: sql<string>`trim(concat(${users.firstName}, ' ', ${users.lastName}))`,
        recipientName: nameSql(recipient),
        canView: feedbackViewers.id,
      })
      .from(performanceFeedback)
      .innerJoin(users, eq(users.id, performanceFeedback.senderId))
      .innerJoin(
        recipient as any,
        eq(recipient.id, performanceFeedback.recipientId),
      )
      .leftJoin(
        feedbackViewers,
        and(
          eq(feedbackViewers.feedbackId, performanceFeedback.id),
          eq(feedbackViewers.userId, user.id),
        ),
      )
      .where(
        and(
          inArray(performanceFeedback.goalId, ids),
          eq(performanceFeedback.isArchived, false),
          isNotNull(performanceFeedback.body),
        ),
      )
      .orderBy(desc(performanceFeedback.createdAt));

    const hr = HR_ROLES.includes(user.role);
    const feedback = rows
      .filter((row) => hr || row.canView || row.senderId === user.id)
      .map((row) => ({
        id: row.id,
        body: row.body,
        kind: row.kind,
        createdAt: row.createdAt,
        senderName: row.isAnonymous ? null : row.senderName,
        recipientName: row.recipientName,
        mine: row.senderId === user.id,
      }));

    const me = await this.scope.employeeIdOf(user);
    const all = await this.requestRows(
      and(
        eq(feedbackRequests.companyId, companyId),
        inArray(feedbackRequests.goalId, ids),
      ),
    );
    return {
      feedback,
      // Waiting on this user to answer.
      requestsForMe: all.filter(
        (row) => row.responderId === me && row.status === 'pending',
      ),
      // What this user has asked for on it.
      myRequests: all.filter((row) => row.requesterId === user.id),
    };
  }

  /** Requests waiting on this user, and the ones they've made. */
  async requests(user: User) {
    const me = await this.scope.employeeIdOf(user);
    const [inbox, sent] = await Promise.all([
      me
        ? this.requestRows(
            and(
              eq(feedbackRequests.companyId, user.companyId),
              eq(feedbackRequests.responderId, me),
              eq(feedbackRequests.status, 'pending'),
            ),
          )
        : [],
      this.requestRows(
        and(
          eq(feedbackRequests.companyId, user.companyId),
          eq(feedbackRequests.requesterId, user.id),
        ),
        50,
      ),
    ]);
    return { inbox, sent };
  }

  /** Asks up to three colleagues for feedback on a task of yours. */
  async ask(dto: AskForFeedbackDto, user: User) {
    const { companyId } = user;
    const me = await this.scope.employeeIdOf(user);
    if (!me) {
      throw new BadRequestException('Only employees can ask for feedback.');
    }
    const goalId = (await this.taskOf(dto.goalId, me, companyId)) as string;

    const lines = await this.scope.allLines(companyId);
    const responderIds = [...new Set(dto.responderIds)].filter(
      (id) => id !== me,
    );
    if (!responderIds.length) {
      throw new BadRequestException('Choose someone other than yourself.');
    }
    for (const id of responderIds) {
      const line = lines.find((row) => row.id === id);
      if (!line || isLeaver(line.employmentStatus)) {
        throw new BadRequestException(
          'You can only ask people who work here now.',
        );
      }
    }

    // Asking the same person about the same task twice adds nothing.
    const waiting = await this.db
      .select({ responderId: feedbackRequests.responderId })
      .from(feedbackRequests)
      .where(
        and(
          eq(feedbackRequests.requesterId, user.id),
          eq(feedbackRequests.goalId, goalId),
          eq(feedbackRequests.status, 'pending'),
          inArray(feedbackRequests.responderId, responderIds),
        ),
      );
    const already = new Set(waiting.map((row) => row.responderId));
    const fresh = responderIds.filter((id) => !already.has(id));
    if (!fresh.length) return [];

    const created = await this.db
      .insert(feedbackRequests)
      .values(
        fresh.map((responderId) => ({
          companyId,
          requesterId: user.id,
          subjectId: me,
          responderId,
          goalId,
          message: dto.message?.trim() || null,
        })),
      )
      .returning();

    const [name, task] = await Promise.all([
      this.firstNameOfUser(user.id),
      this.taskTitle(goalId),
    ]);
    for (const row of created) {
      await this.tell(companyId, row.responderId, {
        title: 'Feedback request',
        body: `${name ?? 'A colleague'} asked for your feedback on “${task}”.`,
        type: 'feedback',
        goalId,
        requestId: row.id,
      });
    }
    return created;
  }

  /** Says no to a request. Only the person asked can. */
  async decline(id: string, user: User) {
    const me = await this.scope.employeeIdOf(user);
    const request = await this.pendingRequestFor(id, me, user.companyId);
    const [updated] = await this.db
      .update(feedbackRequests)
      .set({ status: 'declined', answeredAt: new Date() })
      .where(eq(feedbackRequests.id, request.id))
      .returning();
    return updated;
  }

  /**
   * Someone finished a task: their manager gets a nudge to give feedback,
   * if the company's settings let them. Not when the manager finished it
   * themselves. A failure is logged, not thrown: the task is already saved.
   */
  async taskCompleted(
    task: { id: string; title: string; companyId: string },
    owners: { goalId: string; employeeId: string | null }[],
    by: Pick<User, 'id'>,
  ) {
    try {
      const byManager = new Map<
        string,
        { goalId: string; employeeId: string }[]
      >();
      for (const owner of owners) {
        if (!owner.employeeId) continue;
        const managerUserId = await this.scope.lineManagerUserId(
          task.companyId,
          owner.employeeId,
        );
        if (!managerUserId || managerUserId === by.id) continue;
        if (
          !(await this.mayGive(managerUserId, owner.employeeId, task.companyId))
        ) {
          continue;
        }
        const list = byManager.get(managerUserId) ?? [];
        list.push({ goalId: owner.goalId, employeeId: owner.employeeId });
        byManager.set(managerUserId, list);
      }
      if (!byManager.size) return;

      const lines = await this.scope.allLines(task.companyId);
      for (const [managerUserId, done] of byManager) {
        const manager = lines.find((line) => line.userId === managerUserId);
        if (!manager) continue;
        const who =
          done.length === 1
            ? ((await this.firstNameOfEmployee(done[0].employeeId)) ??
              'Someone')
            : 'Your team';
        await this.tell(task.companyId, manager.id, {
          title: 'Task finished',
          body: `${who} finished “${task.title}”. Give them feedback?`,
          type: 'feedback',
          goalId: done[0].goalId,
        });
      }
    } catch (error) {
      this.logger.error(`Feedback nudge for task ${task.id} failed`, error);
    }
  }

  /** Whether a manager's settings let them give their report feedback. */
  private async mayGive(
    managerUserId: string,
    recipientId: string,
    companyId: string,
  ) {
    const [row] = await this.db
      .select({ role: companyRoles.name })
      .from(users)
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .where(eq(users.id, managerUserId))
      .limit(1);
    const role = HR_ROLES.includes(row?.role ?? '') ? row!.role : 'manager';
    try {
      await this.feedback.assertAllowed(
        { recipientId, type: 'manager_to_employee', isAnonymous: false },
        { id: managerUserId, companyId, role: role as User['role'] },
      );
      return true;
    } catch {
      return false;
    }
  }

  private async pendingRequestFor(
    id: string,
    me: string | null,
    companyId: string,
  ) {
    const [request] = me
      ? await this.db
          .select()
          .from(feedbackRequests)
          .where(
            and(
              eq(feedbackRequests.id, id),
              eq(feedbackRequests.companyId, companyId),
              eq(feedbackRequests.responderId, me),
            ),
          )
          .limit(1)
      : [];
    if (!request) throw new NotFoundException('Request not found.');
    if (request.status !== 'pending') {
      throw new BadRequestException('You’ve already answered this request.');
    }
    return request;
  }

  /**
   * The task feedback is about, as the person's own copy: a team task has
   * one for each member. Null when there's no task.
   */
  private async taskOf(
    goalId: string | null,
    employeeId: string,
    companyId: string,
  ): Promise<string | null> {
    if (!goalId) return null;
    const [goal] = await this.db
      .select({
        id: performanceGoals.id,
        employeeId: performanceGoals.employeeId,
        sharedTaskId: performanceGoals.sharedTaskId,
      })
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.id, goalId),
          eq(performanceGoals.companyId, companyId),
          eq(performanceGoals.isArchived, false),
        ),
      );
    if (!goal) throw new BadRequestException('Task not found.');
    if (goal.employeeId === employeeId) return goal.id;
    if (goal.sharedTaskId) {
      const [copy] = await this.db
        .select({ id: performanceGoals.id })
        .from(performanceGoals)
        .where(
          and(
            eq(performanceGoals.sharedTaskId, goal.sharedTaskId),
            eq(performanceGoals.employeeId, employeeId),
            eq(performanceGoals.isArchived, false),
          ),
        );
      if (copy) return copy.id;
    }
    throw new BadRequestException('That task isn’t theirs.');
  }

  private async requestRows(where: ReturnType<typeof and>, limit = 100) {
    const responder = alias(employees, 'responder');
    const subject = alias(employees, 'subject');
    return this.db
      .select({
        id: feedbackRequests.id,
        status: feedbackRequests.status,
        message: feedbackRequests.message,
        createdAt: feedbackRequests.createdAt,
        answeredAt: feedbackRequests.answeredAt,
        goalId: feedbackRequests.goalId,
        goalTitle: performanceGoals.title,
        requesterId: feedbackRequests.requesterId,
        subjectId: feedbackRequests.subjectId,
        subjectName: nameSql(subject),
        responderId: feedbackRequests.responderId,
        responderName: nameSql(responder),
      })
      .from(feedbackRequests)
      .innerJoin(subject as any, eq(subject.id, feedbackRequests.subjectId))
      .innerJoin(
        responder as any,
        eq(responder.id, feedbackRequests.responderId),
      )
      .leftJoin(
        performanceGoals,
        eq(performanceGoals.id, feedbackRequests.goalId),
      )
      .where(where)
      .orderBy(desc(feedbackRequests.createdAt))
      .limit(limit);
  }

  private async taskTitle(goalId: string) {
    const [row] = await this.db
      .select({ title: performanceGoals.title })
      .from(performanceGoals)
      .where(eq(performanceGoals.id, goalId));
    return row?.title ?? null;
  }

  private async firstNameOfUser(userId: string) {
    const [row] = await this.db
      .select({ firstName: users.firstName })
      .from(users)
      .where(eq(users.id, userId));
    return row?.firstName ?? null;
  }

  private async firstNameOfEmployee(employeeId: string) {
    const [row] = await this.db
      .select({ firstName: employees.firstName })
      .from(employees)
      .where(eq(employees.id, employeeId));
    return row?.firstName ?? null;
  }

  /** The bell and a push to one person. Logged, not thrown, on failure. */
  private async tell(
    companyId: string,
    employeeId: string,
    message: {
      title: string;
      body: string;
      type: string;
      goalId?: string | null;
      requestId?: string;
    },
  ) {
    try {
      await this.pusher.createEmployeeNotification(
        companyId,
        employeeId,
        message.body,
        message.type,
      );
      await this.push.createAndSendToEmployee(employeeId, {
        title: message.title,
        body: message.body,
        type: message.type,
        // Opens the task, where they can give or answer.
        route: message.goalId ? TASK_SCREEN : undefined,
        data: message.goalId
          ? {
              id: message.goalId,
              ...(message.requestId ? { requestId: message.requestId } : {}),
            }
          : {},
      });
    } catch (error) {
      this.logger.error(`Feedback notification to ${employeeId} failed`, error);
    }
  }
}
