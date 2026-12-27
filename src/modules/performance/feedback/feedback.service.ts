import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import type { db } from 'src/drizzle/types/drizzle';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { eq, and, sql, inArray, or } from 'drizzle-orm';
import type { User } from 'src/common/types/user.type';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { feedbackViewers } from './schema/performance-feedback-viewers.schema';
import { performanceFeedback } from './schema/performance-feedback.schema';
import { AuditService } from 'src/modules/audit/audit.service';
import { feedbackResponses } from './schema/performance-feedback-responses.schema';
import {
  companyRoles,
  departments,
  employees,
  jobRoles,
  users,
} from 'src/drizzle/schema';
import { feedbackQuestions } from './schema/performance-feedback-questions.schema';
import { CacheService } from 'src/common/cache/cache.service';
import { feedbackSettings } from './schema/performance-feedback-settings.schema';
import { feedbackRules } from './schema/performance-feedback-rules.schema';
import { performanceGoals } from '../goals/schema/performance-goals.schema';

/** Roles that can send every kind of feedback, whatever the settings. */
const FEEDBACK_ADMIN_ROLES = ['super_admin', 'admin', 'hr_manager', 'hr'];
/** Roles that use the manager rules; everyone else uses the employee rules. */
const FEEDBACK_MANAGER_ROLES = ['manager', 'team_lead'];

@Injectable()
export class FeedbackService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
    private readonly cache: CacheService,
  ) {}

  private tags(companyId: string) {
    return [`company:${companyId}:feedback`];
  }
  private async invalidate(companyId: string) {
    await this.cache.bumpCompanyVersion(companyId);
    // Or, if you wire native Redis tagging:
    // await this.cache.invalidateTags(this.tags(companyId));
  }

  /**
   * Feedback follows the company's settings: 360 feedback must be on for the
   * sender's group, the kind allowed, any same-office or same-department
   * limit met, and anonymity allowed when it's asked for.
   */
  async assertAllowed(
    dto: Pick<CreateFeedbackDto, 'recipientId' | 'type' | 'isAnonymous'>,
    user: Pick<User, 'id' | 'companyId' | 'role'>,
  ) {
    const [recipient] = await this.db
      .select({
        id: employees.id,
        userId: employees.userId,
        locationId: employees.locationId,
        departmentId: employees.departmentId,
      })
      .from(employees)
      .where(
        and(
          eq(employees.id, dto.recipientId),
          eq(employees.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!recipient) throw new NotFoundException('Employee not found.');

    const [settings] = await this.db
      .select()
      .from(feedbackSettings)
      .where(eq(feedbackSettings.companyId, user.companyId))
      .limit(1)
      .execute();
    // Companies set up before feedback settings existed keep working.
    if (!settings) return;

    if (dto.isAnonymous && !settings.allowAnonymous) {
      throw new BadRequestException(
        'Anonymous feedback is switched off. Send it with your name instead.',
      );
    }

    if (FEEDBACK_ADMIN_ROLES.includes(user.role)) return;

    const group = FEEDBACK_MANAGER_ROLES.includes(user.role)
      ? 'manager'
      : 'employee';
    const groupOn =
      group === 'manager'
        ? settings.enableManagerFeedback !== false
        : settings.enableEmployeeFeedback !== false;
    if (!groupOn) {
      throw new ForbiddenException(
        'Your company has switched 360° feedback off for your role.',
      );
    }
    if (group === 'employee' && dto.type === 'manager_to_employee') {
      throw new ForbiddenException(
        'Only managers can give feedback to people they manage.',
      );
    }

    const [rule] = await this.db
      .select()
      .from(feedbackRules)
      .where(
        and(
          eq(feedbackRules.companyId, user.companyId),
          eq(feedbackRules.group, group),
          eq(feedbackRules.type, dto.type),
        ),
      )
      .limit(1)
      .execute();
    if (!rule?.enabled) {
      throw new ForbiddenException(
        'Your company doesn’t allow this kind of feedback.',
      );
    }

    if (!rule.officeOnly && !rule.departmentOnly) return;
    const [sender] = await this.db
      .select({
        locationId: employees.locationId,
        departmentId: employees.departmentId,
      })
      .from(employees)
      .where(
        and(
          eq(employees.userId, user.id),
          eq(employees.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    // Feedback about yourself is never outside your office or department.
    if (!sender || recipient.userId === user.id) return;

    if (rule.officeOnly && sender.locationId !== recipient.locationId) {
      throw new BadRequestException(
        'You can only give this kind of feedback to people in your office.',
      );
    }
    if (rule.departmentOnly && sender.departmentId !== recipient.departmentId) {
      throw new BadRequestException(
        'You can only give this kind of feedback to people in your department.',
      );
    }
  }

  async create(dto: CreateFeedbackDto, user: User) {
    const { companyId, id: userId } = user;
    await this.assertAllowed(dto, user);

    // Create feedback
    const [newFeedback] = await this.db
      .insert(performanceFeedback)
      .values({
        senderId: userId,
        recipientId: dto.recipientId,
        type: dto.type,
        isAnonymous: dto.isAnonymous ?? false,
        companyId,
      })
      .returning()
      .execute();

    // Insert responses
    if (dto.responses?.length) {
      await this.db
        .insert(feedbackResponses)
        .values(
          dto.responses.map((r) => ({
            feedbackId: newFeedback.id,
            question: r.questionId, // schema uses "question" column (id)
            answer: r.answer,
          })),
        )
        .execute();
    }

    // Resolve viewer IDs and insert viewers
    const viewerIds = await this.resolveViewerIds(
      (dto.shareScope as 'private' | 'managers' | 'person_managers' | 'team') ??
        'private',
      dto.recipientId,
    );
    if (viewerIds.length) {
      await this.db
        .insert(feedbackViewers)
        .values(
          viewerIds.map((viewerId) => ({
            feedbackId: newFeedback.id,
            userId: viewerId,
          })),
        )
        .execute();
    }

    await this.auditService.logAction({
      action: 'create',
      entity: 'feedback',
      entityId: newFeedback.id,
      userId,
      details: 'Feedback created',
      changes: {
        feedbackId: newFeedback.id,
        recipientId: dto.recipientId,
        type: dto.type,
        isAnonymous: dto.isAnonymous ?? false,
      },
    });

    await this.invalidate(companyId);

    return newFeedback;
  }

  async resolveViewerIds(
    scope: 'private' | 'managers' | 'person_managers' | 'team',
    recipientId: string,
  ): Promise<string[]> {
    const [recipient] = await this.db
      .select()
      .from(employees)
      .where(eq(employees.id, recipientId))
      .execute();
    if (!recipient) return [];

    const getManagerUserId = async () => {
      if (recipient.managerId) {
        const [manager] = await this.db
          .select()
          .from(employees)
          .where(eq(employees.id, recipient.managerId))
          .execute();
        if (manager?.userId) return manager.userId;
      }
      const [superAdmin] = await this.db
        .select({ id: users.id })
        .from(users)
        .innerJoin(companyRoles, eq(users.companyRoleId, companyRoles.id))
        .where(
          and(
            eq(users.companyId, recipient.companyId),
            eq(companyRoles.name, 'super_admin'),
          ),
        )
        .limit(1)
        .execute();
      return superAdmin?.id ?? null;
    };

    switch (scope) {
      case 'private':
        return recipient.userId ? [recipient.userId] : [];
      case 'managers': {
        const managerUserId = await getManagerUserId();
        return managerUserId ? [managerUserId] : [];
      }
      case 'person_managers': {
        const ids: string[] = [];
        if (recipient.userId) ids.push(recipient.userId);
        const managerUserId = await getManagerUserId();
        if (managerUserId) ids.push(managerUserId);
        return ids;
      }
      case 'team': {
        if (!recipient.departmentId) return [];
        const teammates = await this.db.query.employees.findMany({
          where: (e, { eq }) => eq(e.departmentId, recipient.departmentId),
        });
        return teammates
          .map((t) => t.userId)
          .filter((id): id is string => !!id);
      }
    }
  }

  // Visible feedback for a recipient to a given viewer
  async getFeedbackForRecipient(recipientId: string, viewer: User) {
    const feedbacks = await this.db
      .select()
      .from(performanceFeedback)
      .where(eq(performanceFeedback.recipientId, recipientId))
      .execute();

    const visibleFeedback: any[] = [];
    for (const fb of feedbacks) {
      const [viewerAccess] = await this.db
        .select()
        .from(feedbackViewers)
        .where(
          and(
            eq(feedbackViewers.feedbackId, fb.id),
            eq(feedbackViewers.userId, viewer.id),
          ),
        )
        .execute();
      if (!viewerAccess) continue;

      const responses = await this.db
        .select()
        .from(feedbackResponses)
        .where(eq(feedbackResponses.feedbackId, fb.id))
        .execute();

      visibleFeedback.push({ ...fb, responses });
    }
    return visibleFeedback;
  }

  async getFeedbackBySender(senderId: string) {
    return this.db
      .select()
      .from(performanceFeedback)
      .where(eq(performanceFeedback.senderId, senderId))
      .execute();
  }

  async getResponsesForFeedback(feedbackIds: string[]) {
    if (!feedbackIds.length) return [];
    return this.db
      .select({
        feedbackId: feedbackResponses.feedbackId,
        questionId: feedbackResponses.question,
      })
      .from(feedbackResponses)
      .where(inArray(feedbackResponses.feedbackId, feedbackIds))
      .execute();
  }

  async findAll(
    companyId: string,
    filters?: { type?: string; departmentId?: string },
  ) {
    return this.cache.getOrSetVersioned(
      companyId,
      [
        'feedback',
        'list',
        'v3',
        filters?.type ?? 'all',
        filters?.departmentId ?? 'any',
      ],
      async () => {
        const conditions = [
          eq(performanceFeedback.companyId, companyId),
          filters?.type === 'archived'
            ? eq(performanceFeedback.isArchived, true)
            : eq(performanceFeedback.isArchived, false),
        ];

        if (
          filters?.type &&
          filters.type !== 'all' &&
          filters.type !== 'archived'
        ) {
          conditions.push(eq(performanceFeedback.type, filters.type));
        }
        if (filters?.departmentId) {
          conditions.push(eq(departments.id, filters.departmentId));
        }

        const feedbacks = await this.db
          .select({
            id: performanceFeedback.id,
            recipientId: performanceFeedback.recipientId,
            type: performanceFeedback.type,
            createdAt: performanceFeedback.createdAt,
            isAnonymous: performanceFeedback.isAnonymous,
            isArchived: performanceFeedback.isArchived,
            kind: performanceFeedback.kind,
            goalTitle: performanceGoals.title,
            employeeName: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
            senderFirstName: users.firstName,
            senderLastName: users.lastName,
            departmentName: departments.name,
            departmentId: departments.id,
            jobRoleName: jobRoles.title,
          })
          .from(performanceFeedback)
          .where(and(...conditions))
          .leftJoin(
            employees,
            eq(employees.id, performanceFeedback.recipientId),
          )
          .leftJoin(departments, eq(departments.id, employees.departmentId))
          .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
          .leftJoin(users, eq(users.id, performanceFeedback.senderId))
          .leftJoin(
            performanceGoals,
            eq(performanceGoals.id, performanceFeedback.goalId),
          )
          .execute();

        const feedbackIds = feedbacks.map((f) => f.id);
        const responses = await this.getResponsesForFeedback(feedbackIds);

        return feedbacks.map((f) => ({
          id: f.id,
          recipientId: f.recipientId,
          type: f.type,
          createdAt: f.createdAt,
          employeeName: f.employeeName,
          senderName: f.isAnonymous
            ? 'Anonymous'
            : `${f.senderFirstName ?? ''} ${f.senderLastName ?? ''}`.trim(),
          questionsCount: responses.filter((r) => r.feedbackId === f.id).length,
          // Quick feedback: praise or something to work on, and its task.
          kind: f.kind,
          goalTitle: f.goalTitle,
          departmentName: f.departmentName,
          jobRoleName: f.jobRoleName,
          departmentId: f.departmentId,
          isArchived: f.isArchived,
        }));
      },
      { tags: this.tags(companyId) },
    );
  }

  async getCounts(
    companyId: string,
    expectedTypes: string[] = [],
    /** Only feedback about these people (a manager's team); null for all. */
    recipientIds: Set<string> | null = null,
  ) {
    const scope = recipientIds
      ? recipientIds.size
        ? inArray(performanceFeedback.recipientId, [...recipientIds])
        : sql`false`
      : undefined;
    // group by type (non-archived)
    const typeRows = await this.db
      .select({
        type: performanceFeedback.type,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(performanceFeedback)
      .where(
        and(
          eq(performanceFeedback.companyId, companyId),
          eq(performanceFeedback.isArchived, false),
          scope,
        ),
      )
      .groupBy(performanceFeedback.type);

    // totals (all non-archived, and archived)
    const [totals] = await this.db
      .select({
        all: sql<number>`cast(sum(case when ${performanceFeedback.isArchived} = false then 1 else 0 end) as int)`,
        archived: sql<number>`cast(sum(case when ${performanceFeedback.isArchived} = true  then 1 else 0 end) as int)`,
      })
      .from(performanceFeedback)
      .where(and(eq(performanceFeedback.companyId, companyId), scope));

    // Build byType map
    const byType: Record<string, number> = {};
    for (const r of typeRows) {
      // r.type might be nullable depending on schema; guard just in case
      const key = (r.type ?? 'unknown') as string;
      byType[key] = r.count ?? 0;
    }

    // Normalize zeros for expectedTypes (optional)
    for (const t of expectedTypes) {
      if (!(t in byType)) byType[t] = 0;
    }

    return {
      all: totals?.all ?? 0,
      archived: totals?.archived ?? 0,
      ...byType,
    };
  }

  async getCountsForEmployee(
    companyId: string,
    employeeId: string,
    expectedTypes: string[] = [],
  ) {
    // group by type (non-archived)
    const typeRows = await this.db
      .select({
        type: performanceFeedback.type,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(performanceFeedback)
      .where(
        and(
          eq(performanceFeedback.companyId, companyId),
          eq(performanceFeedback.recipientId, employeeId),
          eq(performanceFeedback.isArchived, false),
        ),
      )
      .groupBy(performanceFeedback.type);

    // totals (all non-archived, and archived)
    const [totals] = await this.db
      .select({
        all: sql<number>`cast(sum(case when ${performanceFeedback.isArchived} = false then 1 else 0 end) as int)`,
        archived: sql<number>`cast(sum(case when ${performanceFeedback.isArchived} = true  then 1 else 0 end) as int)`,
      })
      .from(performanceFeedback)
      .where(eq(performanceFeedback.recipientId, employeeId));

    // Build byType map
    const byType: Record<string, number> = {};
    for (const r of typeRows) {
      // r.type might be nullable depending on schema; guard just in case
      const key = (r.type ?? 'unknown') as string;
      byType[key] = r.count ?? 0;
    }

    // Normalize zeros for expectedTypes (optional)
    for (const t of expectedTypes) {
      if (!(t in byType)) byType[t] = 0;
    }

    return {
      all: totals?.all ?? 0,
      archived: totals?.archived ?? 0,
      ...byType,
    };
  }

  async findAllByEmployeeId(
    companyId: string,
    employeeId: string,
    filters?: { type?: string },
  ) {
    return this.cache.getOrSetVersioned(
      companyId,
      ['feedback', 'by-employee', 'v2', employeeId, filters?.type ?? 'all'],
      async () => {
        if (!employeeId) return [];

        const [employee] = await this.db
          .select()
          .from(employees)
          .where(
            and(
              eq(employees.id, employeeId),
              eq(employees.companyId, companyId),
            ),
          )
          .execute();
        if (!employee) return [];

        const baseCondition = and(
          eq(performanceFeedback.companyId, companyId),
          or(
            eq(performanceFeedback.senderId, employee.userId),
            eq(performanceFeedback.recipientId, employeeId),
          ),
          filters?.type === 'archived'
            ? eq(performanceFeedback.isArchived, true)
            : eq(performanceFeedback.isArchived, false),
        );

        const conditions = [baseCondition];
        if (
          filters?.type &&
          filters.type !== 'all' &&
          filters.type !== 'archived'
        ) {
          conditions.push(eq(performanceFeedback.type, filters.type));
        }

        const feedbacks = await this.db
          .select({
            id: performanceFeedback.id,
            type: performanceFeedback.type,
            createdAt: performanceFeedback.createdAt,
            isAnonymous: performanceFeedback.isAnonymous,
            isArchived: performanceFeedback.isArchived,
            kind: performanceFeedback.kind,
            goalTitle: performanceGoals.title,
            employeeName: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
            senderFirstName: users.firstName,
            senderLastName: users.lastName,
            departmentName: departments.name,
            departmentId: departments.id,
            jobRoleName: jobRoles.title,
          })
          .from(performanceFeedback)
          .where(and(...conditions))
          .leftJoin(
            employees,
            eq(employees.id, performanceFeedback.recipientId),
          )
          .leftJoin(departments, eq(departments.id, employees.departmentId))
          .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
          .leftJoin(users, eq(users.id, performanceFeedback.senderId))
          .leftJoin(
            performanceGoals,
            eq(performanceGoals.id, performanceFeedback.goalId),
          )
          .execute();

        const feedbackIds = feedbacks.map((f) => f.id);
        const responses = await this.getResponsesForFeedback(feedbackIds);

        return feedbacks.map((f) => ({
          id: f.id,
          type: f.type,
          createdAt: f.createdAt,
          employeeName: f.employeeName,
          senderName: f.isAnonymous
            ? 'Anonymous'
            : `${f.senderFirstName ?? ''} ${f.senderLastName ?? ''}`.trim(),
          questionsCount: responses.filter((r) => r.feedbackId === f.id).length,
          // Quick feedback: praise or something to work on, and its task.
          kind: f.kind,
          goalTitle: f.goalTitle,
          departmentName: f.departmentName,
          jobRoleName: f.jobRoleName,
          departmentId: f.departmentId,
          isArchived: f.isArchived,
        }));
      },
      { tags: this.tags(companyId) },
    );
  }

  async findOne(id: string, user: User) {
    // ✅ Permission check first (not cached)
    const [item] = await this.db
      .select({
        id: performanceFeedback.id,
        companyId: performanceFeedback.companyId,
        type: performanceFeedback.type,
        createdAt: performanceFeedback.createdAt,
        isAnonymous: performanceFeedback.isAnonymous,
        body: performanceFeedback.body,
        kind: performanceFeedback.kind,
        goalId: performanceFeedback.goalId,
        senderId: performanceFeedback.senderId,
        goalTitle: performanceGoals.title,
        employeeName: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
        senderFirstName: users.firstName,
        senderLastName: users.lastName,
      })
      .from(performanceFeedback)
      .where(
        and(
          eq(performanceFeedback.id, id),
          eq(performanceFeedback.companyId, user.companyId),
        ),
      )
      .leftJoin(employees, eq(employees.id, performanceFeedback.recipientId))
      .leftJoin(users, eq(users.id, performanceFeedback.senderId))
      .leftJoin(
        performanceGoals,
        eq(performanceGoals.id, performanceFeedback.goalId),
      )
      .execute();

    if (!item) {
      throw new NotFoundException('Feedback not found');
    }

    const [viewerAccess] = await this.db
      .select()
      .from(feedbackViewers)
      .where(
        and(
          eq(feedbackViewers.feedbackId, id),
          eq(feedbackViewers.userId, user.id),
        ),
      )
      .execute();

    const allowedRoles = ['admin', 'super_admin'];
    const isPrivileged = allowedRoles.includes((user as any).role);

    // Whoever wrote it can read it back.
    if (!viewerAccess && !isPrivileged && item.senderId !== user.id) {
      // preserve your current behaviour; alternatively throw ForbiddenException
      return 'You do not have permission to view this feedback';
    }

    // 🔒 After permission passes, cache the heavy data block by feedback id.
    const payload = await this.cache.getOrSetVersioned(
      item.companyId,
      ['feedback', 'one', 'v2', id],
      async () => {
        const responses = await this.db
          .select({
            answer: feedbackResponses.answer,
            questionText: feedbackQuestions.question,
            inputType: feedbackQuestions.inputType,
          })
          .from(feedbackResponses)
          .where(eq(feedbackResponses.feedbackId, id))
          .leftJoin(
            feedbackQuestions,
            eq(feedbackResponses.question, feedbackQuestions.id),
          )
          .execute();

        const senderName = item.isAnonymous
          ? 'Anonymous'
          : `${item.senderFirstName ?? ''} ${item.senderLastName ?? ''}`.trim();

        return {
          id: item.id,
          type: item.type,
          createdAt: item.createdAt,
          isAnonymous: item.isAnonymous,
          employeeName: item.employeeName,
          senderName,
          responses,
          body: item.body,
          kind: item.kind,
          goalId: item.goalId,
          goalTitle: item.goalTitle,
        };
      },
      { tags: this.tags(item.companyId) },
    );

    return payload;
  }

  async update(id: string, updateFeedbackDto: UpdateFeedbackDto, user: User) {
    const current = await this.findOne(id, user); // permission check
    if (!current || typeof current === 'string') {
      // not allowed or not found (string means permission denied string per above)
      return current;
    }

    const [updated] = await this.db
      .update(performanceFeedback)
      .set(updateFeedbackDto)
      .where(eq(performanceFeedback.id, id))
      .returning()
      .execute();

    await this.auditService.logAction({
      action: 'update',
      entity: 'feedback',
      entityId: updated.id,
      userId: user.id,
      details: 'Feedback updated',
      changes: { ...updateFeedbackDto },
    });

    await this.invalidate(updated.companyId);
    return updated;
  }

  async remove(id: string, user: User) {
    const current = await this.findOne(id, user); // permission check
    if (!current || typeof current === 'string') {
      return current;
    }

    const [deleted] = await this.db
      .update(performanceFeedback)
      .set({ isArchived: true })
      .where(eq(performanceFeedback.id, id))
      .returning()
      .execute();

    await this.auditService.logAction({
      action: 'delete',
      entity: 'feedback',
      entityId: id,
      userId: user.id,
      details: 'Feedback deleted',
    });

    await this.invalidate(deleted.companyId);
    return deleted;
  }
}
