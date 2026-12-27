import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray, max, ne, sql } from 'drizzle-orm';

import { ApprovalRoutingService } from 'src/common/approvals/approval-routing.service';
import { stepLabel } from 'src/common/approvals/approval-steps';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  approvalSteps,
  approvalWorkflows,
  departments,
  employees,
  jobRoles,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { assetApprovals } from 'src/modules/assets/schema/asset-approval.schema';
import { assetRequests } from 'src/modules/assets/schema/asset-requests.schema';
import { expenseApprovals } from 'src/modules/expenses/schema/expense-approval.schema';
import { expenses } from 'src/modules/expenses/schema/expense.schema';
import { leaveRequests } from 'src/modules/leave/schema/leave-requests.schema';
import { leaveTypes } from 'src/modules/leave/schema/leave-types.schema';
import { performanceGoals } from 'src/modules/performance/goals/schema/performance-goals.schema';
import { probationReviews } from 'src/modules/probation/schema/probation-reviews.schema';
import { attendanceCorrections } from 'src/modules/time/schema/attendance-corrections.schema';

import type { ApprovalKind } from './dto/approvals.dto';

type ChainLevel = {
  approverRole?: string;
  approverId: string;
  status: string;
  actionedAt?: string | null;
};

/** One request waiting on a decision, in the same shape for every module. */
export type PendingApproval = {
  kind: ApprovalKind;
  id: string;
  employeeId: string;
  requesterUserId: string | null;
  requester: {
    name: string;
    avatarUrl: string | null;
    jobRole: string | null;
    department: string | null;
  };
  title: string;
  detail: string | null;
  startDate: string | null;
  endDate: string | null;
  days: number | null;
  amount: number | null;
  urgency: string | null;
  receiptUrl: string | null;
  clockIn: string | null;
  clockOut: string | null;
  recommendation: string | null;
  /** When the current step started waiting. */
  since: Date | string | null;
  step: {
    /** Passed to routing: a person step or a role. */
    approver: string;
    approverUserId: string | null;
    approverName: string | null;
    label: string;
    number: number;
    total: number;
  };
};

type Draft = Omit<PendingApproval, 'requesterUserId' | 'requester' | 'step'> & {
  step: Omit<PendingApproval['step'], 'approverName' | 'approverUserId'> & {
    approverUserId: string | null;
  };
};

const EMPTY_FACTS = {
  startDate: null,
  endDate: null,
  days: null,
  amount: null,
  urgency: null,
  receiptUrl: null,
  clockIn: null,
  clockOut: null,
  recommendation: null,
};

/** Everything waiting on a decision in a company, across every module. */
@Injectable()
export class PendingApprovalsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly routing: ApprovalRoutingService,
    private readonly scope: TeamScopeService,
  ) {}

  async list(companyId: string): Promise<PendingApproval[]> {
    const groups = await Promise.all([
      this.leave(companyId),
      this.expenses(companyId),
      this.assets(companyId),
      this.tasks(companyId),
      this.timesheets(companyId),
      this.probations(companyId),
    ]);
    return this.withPeople(groups.flat());
  }

  private async leave(companyId: string): Promise<Draft[]> {
    const rows = await this.db
      .select({
        id: leaveRequests.id,
        employeeId: leaveRequests.employeeId,
        startDate: leaveRequests.startDate,
        endDate: leaveRequests.endDate,
        totalDays: leaveRequests.totalDays,
        reason: leaveRequests.reason,
        requestedAt: leaveRequests.requestedAt,
        approverId: leaveRequests.approverId,
        approvalChain: leaveRequests.approvalChain,
        leaveType: leaveTypes.name,
      })
      .from(leaveRequests)
      .leftJoin(leaveTypes, eq(leaveTypes.id, leaveRequests.leaveTypeId))
      .where(
        and(
          eq(leaveRequests.companyId, companyId),
          eq(leaveRequests.status, 'pending'),
        ),
      )
      .execute();

    return rows.flatMap((row): Draft[] => {
      const chain = Array.isArray(row.approvalChain)
        ? (row.approvalChain as ChainLevel[])
        : [];
      const index = chain.findIndex((level) => level.status === 'pending');
      if (chain.length && index === -1) return [];
      const current = chain[index];
      const approverUserId = current?.approverId ?? row.approverId ?? null;
      const days = Number(row.totalDays);

      return [
        {
          kind: 'leave',
          id: row.id,
          employeeId: row.employeeId,
          title: row.leaveType ?? 'Leave',
          detail: row.reason ?? null,
          ...EMPTY_FACTS,
          startDate: row.startDate,
          endDate: row.endDate,
          days,
          since: chain[index - 1]?.actionedAt ?? row.requestedAt,
          step: {
            // Leave stores the person, even for a role step.
            approver: approverUserId ? `user:${approverUserId}` : 'manager',
            approverUserId,
            label: current?.approverRole
              ? stepLabel(current.approverRole)
              : 'Approver',
            number: chain.length ? index + 1 : 1,
            total: chain.length || 1,
          },
        },
      ];
    });
  }

  private async expenses(companyId: string): Promise<Draft[]> {
    const steps = await this.db
      .select({
        workflowId: approvalSteps.workflowId,
        sequence: approvalSteps.sequence,
        role: approvalSteps.role,
        id: expenses.id,
        employeeId: expenses.employeeId,
        category: expenses.category,
        purpose: expenses.purpose,
        amount: expenses.amount,
        date: expenses.date,
        receiptUrl: expenses.receiptUrl,
        raisedAt: expenses.createdAt,
      })
      .from(approvalSteps)
      .innerJoin(
        approvalWorkflows,
        eq(approvalWorkflows.id, approvalSteps.workflowId),
      )
      .innerJoin(expenses, eq(expenses.id, approvalWorkflows.entityId))
      .where(
        and(
          eq(expenses.companyId, companyId),
          eq(approvalSteps.status, 'pending'),
          ne(expenses.status, 'rejected'),
        ),
      )
      .execute();

    const current = this.lowestStepPerWorkflow(steps);
    if (!current.length) return [];
    const totals = await this.stepTotals(current.map((s) => s.workflowId));
    const waitingFrom = new Map(
      (
        await this.db
          .select({
            id: expenseApprovals.expenseId,
            at: max(expenseApprovals.createdAt),
          })
          .from(expenseApprovals)
          .where(
            and(
              inArray(
                expenseApprovals.expenseId,
                current.map((s) => s.id),
              ),
              // "pending" marks when its steps were set.
              inArray(expenseApprovals.action, ['approved', 'pending']),
            ),
          )
          .groupBy(expenseApprovals.expenseId)
          .execute()
      ).map((row) => [row.id, row.at]),
    );

    return Promise.all(
      current.map(
        async (row): Promise<Draft> => ({
          kind: 'expense',
          id: row.id,
          employeeId: row.employeeId,
          title: row.category,
          detail: row.purpose,
          ...EMPTY_FACTS,
          startDate: row.date,
          amount: Number(row.amount),
          receiptUrl: row.receiptUrl,
          since: waitingFrom.get(row.id) ?? row.raisedAt,
          step: {
            approver: row.role,
            approverUserId: await this.routing.personFor(
              companyId,
              row.employeeId,
              row.role,
            ),
            label: stepLabel(row.role),
            number: row.sequence,
            total: totals.get(row.workflowId) ?? row.sequence,
          },
        }),
      ),
    );
  }

  private async assets(companyId: string): Promise<Draft[]> {
    const steps = await this.db
      .select({
        workflowId: approvalSteps.workflowId,
        sequence: approvalSteps.sequence,
        role: approvalSteps.role,
        id: assetRequests.id,
        employeeId: assetRequests.employeeId,
        assetType: assetRequests.assetType,
        purpose: assetRequests.purpose,
        urgency: assetRequests.urgency,
        requestDate: assetRequests.requestDate,
        raisedAt: assetRequests.createdAt,
      })
      .from(approvalSteps)
      .innerJoin(
        approvalWorkflows,
        eq(approvalWorkflows.id, approvalSteps.workflowId),
      )
      .innerJoin(
        assetRequests,
        eq(assetRequests.id, approvalWorkflows.entityId),
      )
      .where(
        and(
          eq(assetRequests.companyId, companyId),
          eq(approvalSteps.status, 'pending'),
          ne(assetRequests.status, 'rejected'),
        ),
      )
      .execute();

    const current = this.lowestStepPerWorkflow(steps);
    if (!current.length) return [];
    const totals = await this.stepTotals(current.map((s) => s.workflowId));
    const lastApproved = new Map(
      (
        await this.db
          .select({
            id: assetApprovals.assetRequestId,
            at: max(assetApprovals.createdAt),
          })
          .from(assetApprovals)
          .where(
            and(
              inArray(
                assetApprovals.assetRequestId,
                current.map((s) => s.id),
              ),
              eq(assetApprovals.action, 'approved'),
            ),
          )
          .groupBy(assetApprovals.assetRequestId)
          .execute()
      ).map((row) => [row.id, row.at]),
    );

    return Promise.all(
      current.map(
        async (row): Promise<Draft> => ({
          kind: 'asset',
          id: row.id,
          employeeId: row.employeeId,
          title: row.assetType,
          detail: row.purpose,
          ...EMPTY_FACTS,
          startDate: row.requestDate,
          urgency: row.urgency,
          since: lastApproved.get(row.id) ?? row.raisedAt,
          step: {
            approver: row.role,
            approverUserId: await this.routing.personFor(
              companyId,
              row.employeeId,
              row.role,
            ),
            label: stepLabel(row.role),
            number: row.sequence,
            total: totals.get(row.workflowId) ?? row.sequence,
          },
        }),
      ),
    );
  }

  private async tasks(companyId: string): Promise<Draft[]> {
    const rows = await this.db
      .select({
        id: performanceGoals.id,
        employeeId: performanceGoals.employeeId,
        title: performanceGoals.title,
        description: performanceGoals.description,
        startDate: performanceGoals.startDate,
        dueDate: performanceGoals.dueDate,
        assignedAt: performanceGoals.assignedAt,
      })
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.companyId, companyId),
          eq(performanceGoals.status, 'pending_approval'),
          eq(performanceGoals.isArchived, false),
        ),
      )
      .execute();

    return Promise.all(
      rows
        .filter((row) => row.employeeId)
        .map(
          async (row): Promise<Draft> => ({
            kind: 'task',
            id: row.id,
            employeeId: row.employeeId as string,
            title: row.title,
            detail: row.description ?? null,
            ...EMPTY_FACTS,
            startDate: row.startDate,
            endDate: row.dueDate,
            since: row.assignedAt,
            step: {
              approver: 'manager',
              approverUserId: await this.scope.lineManagerUserId(
                companyId,
                row.employeeId as string,
              ),
              label: stepLabel('manager'),
              number: 1,
              total: 1,
            },
          }),
        ),
    );
  }

  private async timesheets(companyId: string): Promise<Draft[]> {
    const rows = await this.db
      .select()
      .from(attendanceCorrections)
      .where(
        and(
          eq(attendanceCorrections.companyId, companyId),
          eq(attendanceCorrections.status, 'pending'),
        ),
      )
      .execute();

    return Promise.all(
      rows.map(
        async (row): Promise<Draft> => ({
          kind: 'timesheet',
          id: row.id,
          employeeId: row.employeeId,
          title: 'Timesheet correction',
          detail: row.reason,
          ...EMPTY_FACTS,
          startDate: row.workDate,
          clockIn: row.requestedClockIn?.toISOString() ?? null,
          clockOut: row.requestedClockOut?.toISOString() ?? null,
          since: row.createdAt,
          step: {
            approver: 'manager',
            approverUserId: await this.scope.lineManagerUserId(
              companyId,
              row.employeeId,
            ),
            label: stepLabel('manager'),
            number: 1,
            total: 1,
          },
        }),
      ),
    );
  }

  private async probations(companyId: string): Promise<Draft[]> {
    const rows = await this.db
      .select()
      .from(probationReviews)
      .where(
        and(
          eq(probationReviews.companyId, companyId),
          eq(probationReviews.status, 'awaiting_hr'),
        ),
      )
      .execute();

    return rows.map((row) => ({
      kind: 'probation',
      id: row.id,
      employeeId: row.employeeId,
      title: 'Probation decision',
      detail: row.managerNote,
      ...EMPTY_FACTS,
      startDate: row.probationEndDate,
      endDate: row.newEndDate,
      recommendation: row.recommendation,
      since: row.recommendedAt,
      step: {
        approver: 'hr_manager',
        approverUserId: null,
        label: stepLabel('hr_manager'),
        number: 2,
        total: 2,
      },
    }));
  }

  /** Pending steps → the one each workflow is currently on. */
  private lowestStepPerWorkflow<
    T extends { workflowId: string; sequence: number },
  >(steps: T[]): T[] {
    const lowest = new Map<string, T>();
    for (const step of steps) {
      const seen = lowest.get(step.workflowId);
      if (!seen || step.sequence < seen.sequence) {
        lowest.set(step.workflowId, step);
      }
    }
    return [...lowest.values()];
  }

  private async stepTotals(workflowIds: string[]) {
    const rows = await this.db
      .select({
        workflowId: approvalSteps.workflowId,
        total: sql<number>`COUNT(*)::int`,
      })
      .from(approvalSteps)
      .where(inArray(approvalSteps.workflowId, workflowIds))
      .groupBy(approvalSteps.workflowId)
      .execute();
    return new Map(rows.map((row) => [row.workflowId, row.total]));
  }

  private async withPeople(drafts: Draft[]): Promise<PendingApproval[]> {
    if (!drafts.length) return [];

    const people = await this.db
      .select({
        id: employees.id,
        userId: employees.userId,
        firstName: employees.firstName,
        lastName: employees.lastName,
        avatarUrl: users.avatar,
        jobRole: jobRoles.title,
        department: departments.name,
      })
      .from(employees)
      .leftJoin(users, eq(users.id, employees.userId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .where(
        inArray(employees.id, [...new Set(drafts.map((d) => d.employeeId))]),
      )
      .execute();
    const byId = new Map(people.map((person) => [person.id, person]));

    const approverIds = [
      ...new Set(
        drafts
          .map((draft) => draft.step.approverUserId)
          .filter(Boolean) as string[],
      ),
    ];
    const approvers = approverIds.length
      ? await this.db
          .select({
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
          })
          .from(users)
          .where(inArray(users.id, approverIds))
          .execute()
      : [];
    const approverNames = new Map(
      approvers.map((a) => [a.id, `${a.firstName} ${a.lastName}`.trim()]),
    );

    return drafts.map((draft) => {
      const person = byId.get(draft.employeeId);
      return {
        ...draft,
        requesterUserId: person?.userId ?? null,
        requester: {
          name:
            `${person?.firstName ?? ''} ${person?.lastName ?? ''}`.trim() ||
            'Employee',
          avatarUrl: person?.avatarUrl ?? null,
          jobRole: person?.jobRole ?? null,
          department: person?.department ?? null,
        },
        step: {
          ...draft.step,
          approverName: draft.step.approverUserId
            ? (approverNames.get(draft.step.approverUserId) ?? null)
            : null,
        },
      };
    });
  }
}
