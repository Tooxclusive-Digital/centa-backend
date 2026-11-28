import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gte, isNull, lte } from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  companyRoles,
  departments,
  employees,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { leaveRequests } from 'src/modules/leave/schema/leave-requests.schema';

import {
  canonicalApprover,
  ESCALATION_ROLES,
  isPersonStep,
  normalizeSteps,
} from './approval-steps';
import { approvalDelegations } from './schema/approval-delegations.schema';
import { LEAVER_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';

/** How someone got the right to act: their own step, standing in, or escalation. */
export type Acting = 'self' | 'delegate' | 'escalation' | 'admin';

export type ApprovalTiming = {
  /** Days before the approver gets a reminder (0 = never). */
  remindAfterDays: number;
  /** Days before it also goes to their manager and HR (0 = never). */
  escalateAfterDays: number;
};

const DEFAULT_TIMING: ApprovalTiming = {
  remindAfterDays: 2,
  escalateAfterDays: 5,
};

const today = () => new Date().toISOString().slice(0, 10);

/** Who covers when nobody else can: HR first, then an admin, then the super admin. */
const FALLBACK_ORDER = ['hr_manager', 'admin', 'super_admin'] as const;

/**
 * Who approves what, for every module. Resolves chain steps to people,
 * and decides whether someone may act on a step: as the approver, as their
 * stand-in, or because the request has waited too long.
 */
@Injectable()
export class ApprovalRoutingService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
    private readonly scope: TeamScopeService,
    private readonly companySettings: CompanySettingsService,
  ) {}

  // ---------------------------------------------------------------------------
  // Steps → people
  // ---------------------------------------------------------------------------

  isPersonStep = isPersonStep;

  /** True when a user's role satisfies a role step (aliases included). */
  roleMatches(userRole: string | null | undefined, stepRole: string) {
    if (!userRole) return false;
    return canonicalApprover(userRole) === canonicalApprover(stepRole);
  }

  /** The one person a step names; null for a role step or when nobody fits. */
  async personFor(
    companyId: string,
    employeeId: string,
    approver: string,
  ): Promise<string | null> {
    const step = canonicalApprover(approver);
    if (step === 'manager') {
      return this.scope.lineManagerUserId(companyId, employeeId);
    }

    const rows = await this.scope.allLines(companyId);
    const byId = new Map(rows.map((row) => [row.id, row]));

    if (step === 'manager_of_manager') {
      const managerId = byId.get(employeeId)?.managerId;
      // Their manager's line manager (or the default manager).
      return managerId
        ? this.scope.lineManagerUserId(companyId, managerId)
        : null;
    }

    if (step === 'department_head') {
      const heads = await this.departmentHeads(companyId);
      const headEmployeeId = heads.get(employeeId);
      const headUserId =
        headEmployeeId && headEmployeeId !== employeeId
          ? byId.get(headEmployeeId)?.userId
          : null;
      // No head (or they head it themselves): their line manager.
      return headUserId ?? this.scope.lineManagerUserId(companyId, employeeId);
    }

    if (step.startsWith('employee:')) {
      return byId.get(step.slice(9))?.userId ?? null;
    }

    if (step.startsWith('user:')) {
      const userId = step.slice(5);
      return rows.some((row) => row.userId === userId) ? userId : null;
    }
    return null;
  }

  /**
   * For modules that store one approver per step (leave): the person a
   * step names, or a holder of its role who isn't the person asking.
   */
  async concreteApprover(
    companyId: string,
    employeeId: string,
    approver: string,
  ): Promise<string | null> {
    if (isPersonStep(approver)) {
      return this.personFor(companyId, employeeId, approver);
    }
    const requester = (await this.scope.allLines(companyId)).find(
      (line) => line.id === employeeId,
    )?.userId;
    return this.firstUserWithRole(
      companyId,
      canonicalApprover(approver),
      requester ?? undefined,
    );
  }

  /**
   * The longest-standing holder of a role who can take it today, else the
   * longest-standing one who still works here (if they're all on leave,
   * escalation lets HR act while they're away).
   */
  async firstUserWithRole(
    companyId: string,
    role: string,
    exceptUserId?: string,
  ): Promise<string | null> {
    const available = await this.availableHolders(
      companyId,
      role,
      exceptUserId,
    );
    if (available.length) return available[0];
    const holders = await this.roleHolders(companyId);
    return (
      holders.find(
        (holder) =>
          holder.employed !== false &&
          holder.userId !== exceptUserId &&
          this.roleMatches(holder.role, role),
      )?.userId ?? null
    );
  }

  /**
   * Holders of a role who can take a step today: they still work here,
   * aren't the person asking, and aren't on leave unless someone stands in
   * for them. Oldest first.
   */
  async availableHolders(
    companyId: string,
    role: string,
    exceptUserId?: string | null,
  ): Promise<string[]> {
    const [holders, away] = await Promise.all([
      this.roleHolders(companyId),
      this.awayToday(companyId),
    ]);
    const available: string[] = [];
    for (const holder of holders) {
      if (
        holder.employed === false ||
        holder.userId === exceptUserId ||
        !this.roleMatches(holder.role, role)
      ) {
        continue;
      }
      if (
        away.has(holder.userId) &&
        !(await this.delegateOf(companyId, holder.userId))
      ) {
        continue;
      }
      available.push(holder.userId);
    }
    return available;
  }

  /**
   * Whether anyone in a role can take a step today. When nobody can (no
   * one has the role, they've left, they're the person asking, or they're
   * on leave with no stand-in), HR has the authority instead: see
   * `coverRole`.
   */
  async roleCovered(
    companyId: string,
    role: string,
    exceptUserId?: string | null,
  ): Promise<boolean> {
    return (
      (await this.availableHolders(companyId, role, exceptUserId)).length > 0
    );
  }

  /**
   * Who acts for a role step today: the role itself if someone in it can,
   * else HR, then an admin, then the super admin.
   */
  async coverRole(
    companyId: string,
    role: string,
    exceptUserId?: string | null,
  ): Promise<string> {
    if (await this.roleCovered(companyId, role, exceptUserId)) return role;
    for (const fallback of FALLBACK_ORDER) {
      if (await this.roleCovered(companyId, fallback, exceptUserId)) {
        return fallback;
      }
    }
    return role;
  }

  /** The user behind an employee, from the cached reporting lines. */
  private async userOfEmployee(
    companyId: string,
    employeeId: string | null | undefined,
  ): Promise<string | null> {
    if (!employeeId) return null;
    const lines = await this.scope.allLines(companyId);
    return lines.find((line) => line.id === employeeId)?.userId ?? null;
  }

  /**
   * Who approves when no step finds anyone: HR first, as everything should
   * go through HR, then an admin, and the super admin only as a last
   * resort. Never the person asking, unless they're the only one there is.
   */
  async fallbackApprover(
    companyId: string,
    requesterUserId?: string,
  ): Promise<{ userId: string; role: string } | null> {
    for (const role of FALLBACK_ORDER) {
      const userId = await this.firstUserWithRole(
        companyId,
        role,
        requesterUserId,
      );
      if (userId) return { userId, role };
    }
    return null;
  }

  /** Each employee → their department head's employee ID. */
  private departmentHeads(companyId: string): Promise<Map<string, string>> {
    return this.cache
      .getOrSetVersioned(companyId, ['approvals', 'department-heads'], () =>
        this.db
          .select({ employeeId: employees.id, headId: departments.headId })
          .from(employees)
          .innerJoin(departments, eq(departments.id, employees.departmentId))
          .where(eq(employees.companyId, companyId))
          .execute(),
      )
      .then(
        (rows) =>
          new Map(
            rows
              .filter((row) => row.headId)
              .map((row) => [row.employeeId, row.headId as string]),
          ),
      );
  }

  /**
   * Every login in the company with its role, and whether they still work
   * here (a login without an employee record counts as employed).
   */
  private roleHolders(
    companyId: string,
  ): Promise<{ userId: string; role: string; employed: boolean }[]> {
    return this.cache.getOrSetVersioned(
      companyId,
      ['approvals', 'role-holders-v2'],
      async () => {
        const rows = await this.db
          .select({
            userId: users.id,
            role: companyRoles.name,
            employmentStatus: employees.employmentStatus,
          })
          .from(users)
          .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
          .leftJoin(
            employees,
            and(
              eq(employees.userId, users.id),
              eq(employees.companyId, companyId),
            ),
          )
          .where(eq(users.companyId, companyId))
          .orderBy(users.createdAt)
          .execute();
        return rows.map(({ employmentStatus, ...row }) => ({
          ...row,
          employed: !(LEAVER_EMPLOYMENT_STATUSES as readonly string[]).includes(
            employmentStatus ?? '',
          ),
        }));
      },
    );
  }

  // ---------------------------------------------------------------------------
  // Delegation
  // ---------------------------------------------------------------------------

  /** Delegations in force today, for the whole company. */
  private activeDelegations(companyId: string) {
    const day = today();
    return this.cache.getOrSetVersioned(
      companyId,
      ['approvals', 'delegations', day],
      () =>
        this.db
          .select({
            fromUserId: approvalDelegations.fromUserId,
            toUserId: approvalDelegations.toUserId,
          })
          .from(approvalDelegations)
          .where(
            and(
              eq(approvalDelegations.companyId, companyId),
              lte(approvalDelegations.startsOn, day),
              gte(approvalDelegations.endsOn, day),
              isNull(approvalDelegations.revokedAt),
            ),
          )
          .execute(),
      { ttlSeconds: 600 },
    );
  }

  /** People this user is standing in for today. */
  async delegatorIds(user: User): Promise<Set<string>> {
    const rows = await this.activeDelegations(user.companyId);
    return new Set(
      rows.filter((row) => row.toUserId === user.id).map((r) => r.fromUserId),
    );
  }

  async delegateOf(companyId: string, userId: string): Promise<string | null> {
    const rows = await this.activeDelegations(companyId);
    return rows.find((row) => row.fromUserId === userId)?.toUserId ?? null;
  }

  // ---------------------------------------------------------------------------
  // Waiting too long, or the approver is away
  // ---------------------------------------------------------------------------

  timing(companyId: string): Promise<ApprovalTiming> {
    return this.cache.getOrSetVersioned(
      companyId,
      ['approvals', 'timing'],
      async () => {
        const map = await this.companySettings.fetchSettings(companyId, [
          'approvals.remind_after_days',
          'approvals.escalate_after_days',
        ]);
        const read = (key: string, fallback: number) => {
          const raw = map[key];
          const value = Number(raw);
          return raw !== undefined && Number.isFinite(value) && value >= 0
            ? value
            : fallback;
        };
        return {
          remindAfterDays: read(
            'approvals.remind_after_days',
            DEFAULT_TIMING.remindAfterDays,
          ),
          escalateAfterDays: read(
            'approvals.escalate_after_days',
            DEFAULT_TIMING.escalateAfterDays,
          ),
        };
      },
    );
  }

  /** Whole days since a request reached its current step. */
  ageDays(since: Date | string | null | undefined) {
    if (!since) return 0;
    const start = new Date(since).getTime();
    if (Number.isNaN(start)) return 0;
    return Math.max(0, Math.floor((Date.now() - start) / 86_400_000));
  }

  /** Logins on approved leave today. */
  private awayToday(companyId: string): Promise<Set<string>> {
    const day = today();
    return this.cache
      .getOrSetVersioned(
        companyId,
        ['approvals', 'away', day],
        () =>
          this.db
            .select({ userId: employees.userId })
            .from(leaveRequests)
            .innerJoin(employees, eq(employees.id, leaveRequests.employeeId))
            .where(
              and(
                eq(leaveRequests.companyId, companyId),
                eq(leaveRequests.status, 'approved'),
                lte(leaveRequests.startDate, day),
                gte(leaveRequests.endDate, day),
              ),
            )
            .execute(),
        { ttlSeconds: 600 },
      )
      .then(
        (rows) =>
          new Set(rows.map((row) => row.userId).filter(Boolean) as string[]),
      );
  }

  /** On leave today with nobody standing in. */
  async isAway(companyId: string, userId: string) {
    if (!(await this.awayToday(companyId)).has(userId)) return false;
    return !(await this.delegateOf(companyId, userId));
  }

  /**
   * Escalated: waited past the escalation time, or the approver is away
   * with no stand-in. Then their manager and HR can act too.
   */
  async isEscalated(
    companyId: string,
    approverUserId: string | null,
    since: Date | string | null | undefined,
  ) {
    const { escalateAfterDays } = await this.timing(companyId);
    if (escalateAfterDays > 0 && this.ageDays(since) >= escalateAfterDays) {
      return true;
    }
    return Boolean(
      approverUserId && (await this.isAway(companyId, approverUserId)),
    );
  }

  // ---------------------------------------------------------------------------
  // May this user act?
  // ---------------------------------------------------------------------------

  /** On a step that belongs to one person. */
  async canActFor(
    user: User,
    approverUserId: string | null,
    since: Date | string | null | undefined,
  ): Promise<Acting | null> {
    if (approverUserId && user.id === approverUserId) return 'self';
    if (user.role === 'super_admin') return 'admin';
    if (approverUserId && (await this.delegatorIds(user)).has(approverUserId)) {
      return 'delegate';
    }
    if (await this.isEscalated(user.companyId, approverUserId, since)) {
      if (ESCALATION_ROLES.includes(user.role)) return 'escalation';
      if (approverUserId) {
        const approverEmployee = await this.scope.employeeIdOfUser(
          user.companyId,
          approverUserId,
        );
        if (
          approverEmployee &&
          (await this.scope.isUnder(user, approverEmployee))
        ) {
          return 'escalation';
        }
      }
    }
    return null;
  }

  /**
   * On a step anyone with a role can take. HR (and admins) can act at once
   * when nobody in the role can take it today, and on anything that has
   * waited past the escalation time.
   */
  async canActForRole(
    user: User,
    stepRole: string,
    fallbackRoles: readonly string[],
    since: Date | string | null | undefined,
    requesterUserId?: string | null,
  ): Promise<Acting | null> {
    if (this.roleMatches(user.role, stepRole)) return 'self';
    if (
      user.role === 'super_admin' ||
      fallbackRoles.some((role) => this.roleMatches(user.role, role))
    ) {
      return 'admin';
    }
    const delegators = await this.delegatorIds(user);
    if (delegators.size) {
      const holders = await this.roleHolders(user.companyId);
      const standsInForHolder = holders.some(
        (holder) =>
          delegators.has(holder.userId) &&
          this.roleMatches(holder.role, stepRole),
      );
      if (standsInForHolder) return 'delegate';
    }
    if (ESCALATION_ROLES.includes(user.role)) {
      if (
        !(await this.roleCovered(user.companyId, stepRole, requesterUserId))
      ) {
        return 'escalation';
      }
      if (await this.isEscalated(user.companyId, null, since)) {
        return 'escalation';
      }
    }
    return null;
  }

  /**
   * One check for a step of either kind. A person step resolves against the
   * requester; a role step accepts its holders and the fallback roles.
   */
  async canActOnStep(
    user: User,
    step: { approver: string; requesterEmployeeId: string | null },
    fallbackRoles: readonly string[],
    since: Date | string | null | undefined,
  ): Promise<Acting | null> {
    if (isPersonStep(step.approver)) {
      const person = step.requesterEmployeeId
        ? await this.personFor(
            user.companyId,
            step.requesterEmployeeId,
            step.approver,
          )
        : null;
      const acting = await this.canActFor(user, person, since);
      if (acting) return acting;
      return fallbackRoles.some((role) => this.roleMatches(user.role, role))
        ? 'admin'
        : null;
    }
    return this.canActForRole(
      user,
      step.approver,
      fallbackRoles,
      since,
      await this.userOfEmployee(user.companyId, step.requesterEmployeeId),
    );
  }

  // ---------------------------------------------------------------------------
  // Whose inbox is it in?
  // ---------------------------------------------------------------------------

  /**
   * Why a waiting step belongs in this user's inbox, or null. Narrower than
   * `canActOnStep`: a super admin *can* act on everything, but only sees what
   * is routed to them, has escalated, or has nobody to go to.
   */
  async inboxReason(
    user: User,
    step: {
      approver: string;
      approverUserId: string | null;
      requesterUserId?: string | null;
    },
    since: Date | string | null | undefined,
  ): Promise<'yours' | 'delegated' | 'escalated' | null> {
    const isHr = ESCALATION_ROLES.includes(user.role);
    const delegators = await this.delegatorIds(user);

    if (isPersonStep(step.approver)) {
      const approver = step.approverUserId;
      if (!approver) return isHr ? 'escalated' : null;
      if (approver === user.id) return 'yours';
      if (delegators.has(approver)) return 'delegated';
      if (!(await this.isEscalated(user.companyId, approver, since))) {
        return null;
      }
      if (isHr) return 'escalated';
      const approverEmployee = await this.scope.employeeIdOfUser(
        user.companyId,
        approver,
      );
      return approverEmployee &&
        (await this.scope.isUnder(user, approverEmployee))
        ? 'escalated'
        : null;
    }

    if (this.roleMatches(user.role, step.approver)) return 'yours';
    const holders = (await this.roleHolders(user.companyId)).filter(
      (holder) =>
        holder.employed !== false &&
        this.roleMatches(holder.role, step.approver),
    );
    if (holders.some((holder) => delegators.has(holder.userId))) {
      return 'delegated';
    }
    if (!isHr) return null;
    // Nobody in the role can take it today: HR has the authority instead.
    if (
      !(await this.roleCovered(
        user.companyId,
        step.approver,
        step.requesterUserId,
      ))
    ) {
      return 'escalated';
    }
    return (await this.isEscalated(user.companyId, null, since))
      ? 'escalated'
      : null;
  }

  /** Everyone a waiting step would notify. */
  async peopleOnStep(
    companyId: string,
    step: {
      approver: string;
      approverUserId: string | null;
      requesterUserId?: string | null;
    },
  ): Promise<string[]> {
    if (isPersonStep(step.approver)) {
      return step.approverUserId ? [step.approverUserId] : [];
    }
    // Whoever in the role can take it today; HR if nobody can.
    const role = await this.coverRole(
      companyId,
      step.approver,
      step.requesterUserId,
    );
    return this.availableHolders(companyId, role, step.requesterUserId);
  }

  // ---------------------------------------------------------------------------
  // A manager change moves pending leave to the new manager
  // ---------------------------------------------------------------------------

  /**
   * Leave stores its approver, so a change of manager would strand pending
   * requests with the old one. Re-resolve the person steps still waiting.
   * Expenses, assets and tasks resolve the manager when someone acts, so
   * they follow automatically.
   */
  async reroutePendingLeave(companyId: string, employeeId: string) {
    const pending = await this.db
      .select({
        id: leaveRequests.id,
        approverId: leaveRequests.approverId,
        approvalChain: leaveRequests.approvalChain,
      })
      .from(leaveRequests)
      .where(
        and(
          eq(leaveRequests.companyId, companyId),
          eq(leaveRequests.employeeId, employeeId),
          eq(leaveRequests.status, 'pending'),
        ),
      )
      .execute();
    if (!pending.length) return 0;

    const settings = await this.companySettings.fetchSettings(companyId, [
      'leave.approver',
    ]);
    const singleApprover = canonicalApprover(
      (settings['leave.approver'] as string) || 'manager',
    );

    let moved = 0;
    for (const request of pending) {
      const chain = Array.isArray(request.approvalChain)
        ? (request.approvalChain as {
            approverRole?: string;
            approverId: string;
            status: string;
          }[])
        : [];

      if (chain.length) {
        let changed = false;
        const next = await Promise.all(
          chain.map(async (level) => {
            if (level.status !== 'pending' || !level.approverRole) return level;
            if (!isPersonStep(level.approverRole)) return level;
            const person = await this.personFor(
              companyId,
              employeeId,
              level.approverRole,
            );
            if (!person || person === level.approverId) return level;
            changed = true;
            return { ...level, approverId: person };
          }),
        );
        if (!changed) continue;
        const current = next.find((level) => level.status === 'pending');
        await this.db
          .update(leaveRequests)
          .set({
            approvalChain: next,
            approverId: current?.approverId ?? request.approverId,
            updatedAt: new Date(),
          })
          .where(eq(leaveRequests.id, request.id))
          .execute();
        moved++;
      } else if (isPersonStep(singleApprover)) {
        const person = await this.personFor(
          companyId,
          employeeId,
          singleApprover,
        );
        if (!person || person === request.approverId) continue;
        await this.db
          .update(leaveRequests)
          .set({ approverId: person, updatedAt: new Date() })
          .where(eq(leaveRequests.id, request.id))
          .execute();
        moved++;
      }
    }
    if (moved) await this.cache.bumpCompanyVersion(companyId);
    return moved;
  }

  /** For callers that only have raw chain settings. */
  normalizeSteps = normalizeSteps;
}
