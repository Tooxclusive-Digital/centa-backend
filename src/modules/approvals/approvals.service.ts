import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, asc, desc, eq, gte, isNull, lte, or, inArray } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import { CacheService } from 'src/common/cache/cache.service';
import { ApprovalRoutingService } from 'src/common/approvals/approval-routing.service';
import { ESCALATION_ROLES } from 'src/common/approvals/approval-steps';
import { approvalDelegations } from 'src/common/approvals/schema/approval-delegations.schema';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AssetsRequestService } from 'src/modules/assets/assets-request/assets-request.service';
import { AuditService } from 'src/modules/audit/audit.service';
import { ExpensesService } from 'src/modules/expenses/expenses.service';
import { LeaveApprovalService } from 'src/modules/leave/approval/leave-approval.service';
import { GoalsService } from 'src/modules/performance/goals/goals.service';
import { ProbationService } from 'src/modules/probation/probation.service';
import { AttendanceCorrectionsService } from 'src/modules/time/corrections/corrections.service';

import type {
  ActOnApprovalDto,
  ApprovalKind,
  ApprovalTimingDto,
  BulkApprovalDto,
  CreateDelegationDto,
} from './dto/approvals.dto';
import {
  PendingApprovalsService,
  type PendingApproval,
} from './pending-approvals.service';
import { AT_WORK_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';

const today = () => new Date().toISOString().slice(0, 10);

/** The inbox: what's waiting on this person, and acting on it in place. */
@Injectable()
export class ApprovalsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly pending: PendingApprovalsService,
    private readonly routing: ApprovalRoutingService,
    private readonly scope: TeamScopeService,
    private readonly cache: CacheService,
    private readonly companySettings: CompanySettingsService,
    private readonly audit: AuditService,
    private readonly leave: LeaveApprovalService,
    private readonly expenses: ExpensesService,
    private readonly assets: AssetsRequestService,
    private readonly goals: GoalsService,
    private readonly corrections: AttendanceCorrectionsService,
    private readonly probation: ProbationService,
  ) {}

  // ---- Inbox --------------------------------------------------------------

  async inbox(user: User) {
    const [items, timing] = await Promise.all([
      this.pending.list(user.companyId),
      this.routing.timing(user.companyId),
    ]);

    const mine = (
      await Promise.all(
        items.map(async (item) => {
          // Nobody decides their own request, except a super admin with no one above.
          if (item.requesterUserId === user.id && user.role !== 'super_admin') {
            return null;
          }
          const reason = await this.routing.inboxReason(
            user,
            { ...item.step, requesterUserId: item.requesterUserId },
            item.since,
          );
          if (!reason) return null;
          return {
            kind: item.kind,
            id: item.id,
            employeeId: item.employeeId,
            requester: item.requester,
            title: item.title,
            detail: item.detail,
            startDate: item.startDate,
            endDate: item.endDate,
            days: item.days,
            amount: item.amount,
            urgency: item.urgency,
            receiptUrl: item.receiptUrl,
            clockIn: item.clockIn,
            clockOut: item.clockOut,
            recommendation: item.recommendation,
            submittedAt: item.since,
            ageDays: this.routing.ageDays(item.since),
            step: {
              label: item.step.label,
              number: item.step.number,
              total: item.step.total,
            },
            reason,
            onBehalfOf:
              reason === 'yours' ? null : (item.step.approverName ?? null),
          };
        }),
      )
    ).filter((item): item is NonNullable<typeof item> => item !== null);

    mine.sort((a, b) => b.ageDays - a.ageDays);
    return { items: mine, timing };
  }

  /** For the nav: the count, and whether to show Approvals at all. */
  async summary(user: User) {
    const { items } = await this.inbox(user);
    const me = await this.scope.employeeIdOf(user);
    const hasTeam = me
      ? (await this.scope.below(user.companyId, me)).size > 0
      : false;
    const standingIn = (await this.routing.delegatorIds(user)).size > 0;
    return {
      count: items.length,
      escalated: items.filter((item) => item.reason === 'escalated').length,
      hasTeam,
      relevant:
        items.length > 0 ||
        hasTeam ||
        standingIn ||
        ESCALATION_ROLES.includes(user.role),
    };
  }

  // ---- Acting --------------------------------------------------------------

  private async decide(
    user: User,
    item: PendingApproval,
    dto: ActOnApprovalDto,
    ip: string,
  ) {
    if (item.requesterUserId === user.id && user.role !== 'super_admin') {
      throw new ForbiddenException('You can’t decide your own request.');
    }
    const reason = dto.reason?.trim();
    if (dto.decision === 'reject' && !reason) {
      throw new BadRequestException('Say why you’re rejecting this.');
    }
    const approve = dto.decision === 'approve';

    switch (item.kind) {
      case 'leave':
        return approve
          ? this.leave.approveLeaveRequest(item.id, {}, user, ip)
          : this.leave.rejectLeaveRequest(
              item.id,
              { rejectionReason: reason },
              user,
              ip,
            );
      case 'expense':
        return this.expenses.handleExpenseApprovalAction(
          item.id,
          user,
          approve ? 'approved' : 'rejected',
          reason,
        );
      case 'asset':
        return this.assets.handleAssetApprovalAction(
          item.id,
          user,
          approve ? 'approved' : 'rejected',
          reason,
        );
      case 'task':
        return approve
          ? this.goals.approveGoal(item.id, user)
          : this.goals.rejectGoal(item.id, reason as string, user);
      case 'timesheet':
        return this.corrections.decide(user, item.id, approve, reason);
      case 'probation':
        return this.probation.decide(user, item.id, approve, reason);
    }
  }

  async act(
    user: User,
    kind: ApprovalKind,
    id: string,
    dto: ActOnApprovalDto,
    ip: string,
  ) {
    const items = await this.pending.list(user.companyId);
    const item = items.find((row) => row.kind === kind && row.id === id);
    if (!item) {
      throw new NotFoundException('This has already been decided.');
    }
    await this.decide(user, item, dto, ip);
    return { kind, id, decision: dto.decision };
  }

  /** One at a time: one failure doesn't undo the rest. */
  async actOnMany(user: User, dto: BulkApprovalDto, ip: string) {
    const items = await this.pending.list(user.companyId);
    const results: {
      kind: ApprovalKind;
      id: string;
      ok: boolean;
      error?: string;
    }[] = [];

    for (const { kind, id } of dto.items) {
      const item = items.find((row) => row.kind === kind && row.id === id);
      if (!item) {
        results.push({
          kind,
          id,
          ok: false,
          error: 'This has already been decided.',
        });
        continue;
      }
      try {
        await this.decide(user, item, dto, ip);
        results.push({ kind, id, ok: true });
      } catch (error) {
        results.push({
          kind,
          id,
          ok: false,
          error:
            error instanceof Error ? error.message : 'That didn’t go through.',
        });
      }
    }
    return {
      results,
      succeeded: results.filter((row) => row.ok).length,
      failed: results.filter((row) => !row.ok).length,
    };
  }

  // ---- Stand-ins -----------------------------------------------------------

  /** Stand-ins I've set, and people I'm covering, now or later. */
  async delegations(user: User) {
    const from = alias(users, 'delegation_from');
    const to = alias(users, 'delegation_to');
    const rows = await this.db
      .select({
        id: approvalDelegations.id,
        fromUserId: approvalDelegations.fromUserId,
        toUserId: approvalDelegations.toUserId,
        startsOn: approvalDelegations.startsOn,
        endsOn: approvalDelegations.endsOn,
        note: approvalDelegations.note,
        fromFirstName: from.firstName,
        fromLastName: from.lastName,
        toFirstName: to.firstName,
        toLastName: to.lastName,
        toAvatar: to.avatar,
        fromAvatar: from.avatar,
      })
      .from(approvalDelegations)
      .innerJoin(from, eq(from.id, approvalDelegations.fromUserId))
      .innerJoin(to, eq(to.id, approvalDelegations.toUserId))
      .where(
        and(
          eq(approvalDelegations.companyId, user.companyId),
          or(
            eq(approvalDelegations.fromUserId, user.id),
            eq(approvalDelegations.toUserId, user.id),
          ),
          gte(approvalDelegations.endsOn, today()),
          isNull(approvalDelegations.revokedAt),
        ),
      )
      .orderBy(asc(approvalDelegations.startsOn))
      .execute();

    const shape = (row: (typeof rows)[number]) => ({
      id: row.id,
      startsOn: row.startsOn,
      endsOn: row.endsOn,
      note: row.note,
      active: row.startsOn <= today(),
    });
    return {
      outgoing: rows
        .filter((row) => row.fromUserId === user.id)
        .map((row) => ({
          ...shape(row),
          person: {
            name: `${row.toFirstName} ${row.toLastName}`.trim(),
            avatarUrl: row.toAvatar,
          },
        })),
      incoming: rows
        .filter((row) => row.toUserId === user.id)
        .map((row) => ({
          ...shape(row),
          person: {
            name: `${row.fromFirstName} ${row.fromLastName}`.trim(),
            avatarUrl: row.fromAvatar,
          },
        })),
    };
  }

  async createDelegation(user: User, dto: CreateDelegationDto) {
    const startsOn = dto.startsOn.slice(0, 10);
    const endsOn = dto.endsOn.slice(0, 10);
    if (endsOn < startsOn) {
      throw new BadRequestException('The end date is before the start date.');
    }
    if (endsOn < today()) {
      throw new BadRequestException('Those dates have already passed.');
    }

    const [delegate] = await this.db
      .select({ userId: employees.userId })
      .from(employees)
      .where(
        and(
          eq(employees.id, dto.delegateEmployeeId),
          eq(employees.companyId, user.companyId),
          inArray(employees.employmentStatus, [...AT_WORK_EMPLOYMENT_STATUSES]),
        ),
      )
      .limit(1)
      .execute();
    if (!delegate?.userId) {
      throw new BadRequestException(
        'That person doesn’t have a login, so they can’t approve for you.',
      );
    }
    if (delegate.userId === user.id) {
      throw new BadRequestException('Pick someone other than yourself.');
    }

    const [clash] = await this.db
      .select({ id: approvalDelegations.id })
      .from(approvalDelegations)
      .where(
        and(
          eq(approvalDelegations.companyId, user.companyId),
          eq(approvalDelegations.fromUserId, user.id),
          isNull(approvalDelegations.revokedAt),
          lte(approvalDelegations.startsOn, endsOn),
          gte(approvalDelegations.endsOn, startsOn),
        ),
      )
      .orderBy(desc(approvalDelegations.createdAt))
      .limit(1)
      .execute();
    if (clash) {
      throw new BadRequestException(
        'You already have a stand-in for some of those dates.',
      );
    }

    const [created] = await this.db
      .insert(approvalDelegations)
      .values({
        companyId: user.companyId,
        fromUserId: user.id,
        toUserId: delegate.userId,
        startsOn,
        endsOn,
        note: dto.note?.trim() || null,
        createdBy: user.id,
      })
      .returning()
      .execute();

    await this.audit.logAction({
      action: 'create',
      entity: 'approval_delegation',
      entityId: created.id,
      userId: user.id,
      details: `Set a stand-in for approvals, ${startsOn} to ${endsOn}`,
      changes: { toUserId: delegate.userId, startsOn, endsOn },
    });
    await this.cache.bumpCompanyVersion(user.companyId);
    return created;
  }

  async revokeDelegation(user: User, id: string) {
    const [row] = await this.db
      .select({
        id: approvalDelegations.id,
        fromUserId: approvalDelegations.fromUserId,
      })
      .from(approvalDelegations)
      .where(
        and(
          eq(approvalDelegations.id, id),
          eq(approvalDelegations.companyId, user.companyId),
          isNull(approvalDelegations.revokedAt),
        ),
      )
      .limit(1)
      .execute();
    if (!row) throw new NotFoundException('Stand-in not found.');
    if (row.fromUserId !== user.id && !ESCALATION_ROLES.includes(user.role)) {
      throw new ForbiddenException('Only the person who set this can end it.');
    }

    await this.db
      .update(approvalDelegations)
      .set({ revokedAt: new Date() })
      .where(eq(approvalDelegations.id, id))
      .execute();
    await this.audit.logAction({
      action: 'delete',
      entity: 'approval_delegation',
      entityId: id,
      userId: user.id,
      details: 'Ended a stand-in for approvals',
    });
    await this.cache.bumpCompanyVersion(user.companyId);
    return { id };
  }

  // ---- Settings ------------------------------------------------------------

  timing(user: User) {
    return this.routing.timing(user.companyId);
  }

  async saveTiming(user: User, dto: ApprovalTimingDto) {
    if (!ESCALATION_ROLES.includes(user.role)) {
      throw new ForbiddenException('Only HR and admins can change this.');
    }
    if (
      dto.remindAfterDays > 0 &&
      dto.escalateAfterDays > 0 &&
      dto.escalateAfterDays <= dto.remindAfterDays
    ) {
      throw new BadRequestException(
        'Escalate after the reminder, not before it.',
      );
    }
    await this.companySettings.setSetting(
      user.companyId,
      'approvals.remind_after_days',
      dto.remindAfterDays,
    );
    await this.companySettings.setSetting(
      user.companyId,
      'approvals.escalate_after_days',
      dto.escalateAfterDays,
    );
    await this.cache.bumpCompanyVersion(user.companyId);
    return dto;
  }
}
