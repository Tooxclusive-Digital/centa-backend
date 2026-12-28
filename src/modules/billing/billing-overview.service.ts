import { Inject, Injectable } from '@nestjs/common';
import {
  and,
  count,
  countDistinct,
  eq,
  inArray,
  isNull,
  max,
  ne,
  sql,
} from 'drizzle-orm';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { assets } from 'src/modules/assets/schema/assets.schema';
import { benefitPlans } from 'src/modules/benefits/schema/benefit-plan.schema';
import { CURRENT_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { employees } from 'src/modules/core/employees/schema/employee.schema';
import { expenses } from 'src/modules/expenses/schema/expense.schema';
import { leaveRequests } from 'src/modules/leave/schema/leave-requests.schema';
import { salaryAdvance } from 'src/modules/payroll/salary-advance/schema/salary-advance.schema';
import { payroll } from 'src/modules/payroll/schema/payroll-run.schema';
import { performanceAppraisalCycles } from 'src/modules/performance/appraisals/schema/performance-appraisal-cycle.schema';
import { performanceAssessments } from 'src/modules/performance/assessments/schema/performance-assessments.schema';
import { performanceGoals } from 'src/modules/performance/goals/schema/performance-goals.schema';
import { job_postings } from 'src/modules/recruitment/jobs/schema/job-postings.schema';
import { BillingPaymentsService } from './payments.service';
import { PaystackBillingClient } from './paystack-billing.client';
import {
  creditFor,
  freeUntil,
  hasUnpaidChange,
  nextCardTry,
  paidPlanId,
} from './purchase-rules';
import { CYCLE_LABELS, DAY_MS, GRACE_DAYS } from './subscription-rules';
import { SubscriptionsService, cardLabel } from './subscriptions.service';

/** Everything the billing pages show that isn't a payment. */
@Injectable()
export class BillingOverviewService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly subscriptions: SubscriptionsService,
    private readonly payments: BillingPaymentsService,
    private readonly paystack: PaystackBillingClient,
  ) {}

  async overview(user: User) {
    const { companyId } = user;
    const [summary, sub, plans, account, credit, open, canManage, byStatus] =
      await Promise.all([
        this.subscriptions.summary(companyId),
        this.subscriptions.forCompany(companyId),
        this.subscriptions.plans(),
        this.payments.account(companyId),
        this.payments.credit(companyId),
        this.payments.openTransfer(companyId),
        this.payments.canManage(user),
        this.headcount(companyId),
      ]);
    const nameOf = (id: string | null) =>
      plans.find((plan) => plan.id === id)?.name ?? null;

    const bill =
      sub && this.subscriptions.nextBill(sub, plans, summary.activeEmployees);
    const creditNGN = bill ? creditFor(bill.amountNGN, credit) : 0;
    const tries = bill?.dueAt
      ? await this.payments.cardTries(companyId, bill.dueAt)
      : [];
    const nextTries: Date[] = [];
    if (bill?.dueAt && account?.autoPay && account.cardToken) {
      let next = nextCardTry(bill.dueAt, tries.length);
      while (next) {
        nextTries.push(next);
        next = nextCardTry(bill.dueAt, tries.length + nextTries.length);
      }
    }
    const paidPlan = sub && plans.find((plan) => plan.id === paidPlanId(sub));

    return {
      ...summary,
      canManage,
      // A CentaHR support session can look, but never pay.
      canPay: canManage && !user.impersonatedBy,
      online: this.paystack.isOn(),
      people: byStatus,
      creditNGN: credit,
      vatPercent: this.subscriptions.vatPercent(),
      trialStartedAt: sub?.status === 'trialing' ? sub.createdAt : null,
      // Paid for in the trial: Pro stays until then, and their plan follows.
      freeUntil: sub && freeUntil(sub),
      paidPlan: paidPlan ? this.subscriptions.describePlan(paidPlan) : null,
      // Null in a trial, when nothing has been chosen yet.
      nextPayment: bill && {
        planName: bill.plan.name,
        billingCycle: bill.billingCycle,
        dueAt: bill.dueAt,
        lines: bill.lines,
        amountNGN: bill.amountNGN,
        creditNGN,
        toPayNGN: bill.amountNGN - creditNGN,
        covers: { from: bill.periodStart, to: bill.periodEnd },
      },
      change:
        sub?.nextChangeAt && hasUnpaidChange(sub)
          ? {
              planName: nameOf(sub.nextPlanId ?? sub.planId),
              billingCycleLabel:
                CYCLE_LABELS[sub.nextBillingCycle ?? sub.billingCycle],
              from: sub.nextChangeAt,
            }
          : null,
      card: account?.cardToken
        ? {
            label: cardLabel(account),
            brand: account.cardBrand,
            last4: account.cardLast4,
            expMonth: account.cardExpMonth,
            expYear: account.cardExpYear,
          }
        : null,
      autoPay: Boolean(account?.cardToken && account.autoPay),
      accountNumber: account?.accountNumber
        ? {
            bankName: account.bankName,
            accountName: account.accountName,
            accountNumber: account.accountNumber,
          }
        : null,
      // Only when they were turned down for the bill that's still to pay.
      declined:
        tries.length && bill?.dueAt
          ? {
              card: tries[0].paidWith,
              reason: tries[0].reason,
              triedAt: tries.map((attempt) => attempt.at).reverse(),
              nextTries,
            }
          : null,
      lastDay:
        bill?.dueAt && sub?.status !== 'cancelled'
          ? new Date(bill.dueAt.getTime() + GRACE_DAYS * DAY_MS)
          : null,
      openTransfer: open,
    };
  }

  /** Who's counted in the bill, by employment status. */
  private async headcount(companyId: string) {
    const rows = await this.db
      .select({ status: employees.employmentStatus, n: count() })
      .from(employees)
      .where(
        and(
          eq(employees.companyId, companyId),
          inArray(employees.employmentStatus, [...CURRENT_EMPLOYMENT_STATUSES]),
        ),
      )
      .groupBy(employees.employmentStatus)
      .execute();
    const of = (status: string) =>
      Number(rows.find((row) => row.status === status)?.n ?? 0);
    return {
      active: of('active'),
      probation: of('probation'),
      onLeave: of('on_leave'),
    };
  }

  /**
   * How much of each module a company uses: which plan suits it, and what
   * would close if it moved down.
   */
  async usage(companyId: string) {
    const one = async <T>(query: Promise<T[]>) => (await query)[0];
    const [
      people,
      leave,
      runs,
      waiting,
      advances,
      items,
      goals,
      cycles,
      reviews,
      jobs,
      benefits,
    ] = await Promise.all([
      this.subscriptions.activeEmployees(companyId),
      one(
        this.db
          .select({
            n: count(),
            approved: sql<string>`count(*) filter (where ${leaveRequests.status} = 'approved')`,
          })
          .from(leaveRequests)
          .where(eq(leaveRequests.companyId, companyId))
          .execute(),
      ),
      one(
        this.db
          .select({
            n: countDistinct(payroll.payrollRunId),
            last: max(payroll.payrollDate),
          })
          .from(payroll)
          .where(eq(payroll.companyId, companyId))
          .execute(),
      ),
      one(
        this.db
          .select({
            n: count(),
            waiting: sql<string>`count(*) filter (where lower(${expenses.status}) in ('requested', 'pending'))`,
          })
          .from(expenses)
          .where(
            and(eq(expenses.companyId, companyId), isNull(expenses.deletedAt)),
          )
          .execute(),
      ),
      one(
        this.db
          .select({
            people: countDistinct(salaryAdvance.employeeId),
            owed: sql<string>`coalesce(sum(${salaryAdvance.amount} - ${salaryAdvance.totalPaid}), 0)`,
          })
          .from(salaryAdvance)
          .where(
            and(
              eq(salaryAdvance.companyId, companyId),
              eq(salaryAdvance.status, 'approved'),
              ne(salaryAdvance.paymentStatus, 'paid'),
              sql`${salaryAdvance.amount} > ${salaryAdvance.totalPaid}`,
            ),
          )
          .execute(),
      ),
      one(
        this.db
          .select({ n: count() })
          .from(assets)
          .where(
            and(
              eq(assets.companyId, companyId),
              sql`${assets.isDeleted} is not true`,
            ),
          )
          .execute(),
      ),
      one(
        this.db
          .select({ n: count() })
          .from(performanceGoals)
          .where(eq(performanceGoals.companyId, companyId))
          .execute(),
      ),
      one(
        this.db
          .select({ n: count() })
          .from(performanceAppraisalCycles)
          .where(eq(performanceAppraisalCycles.companyId, companyId))
          .execute(),
      ),
      one(
        this.db
          .select({ n: count() })
          .from(performanceAssessments)
          .where(eq(performanceAssessments.companyId, companyId))
          .execute(),
      ),
      one(
        this.db
          .select({ n: count() })
          .from(job_postings)
          .where(eq(job_postings.companyId, companyId))
          .execute(),
      ),
      one(
        this.db
          .select({ n: count() })
          .from(benefitPlans)
          .where(eq(benefitPlans.companyId, companyId))
          .execute(),
      ),
    ]);
    return {
      people,
      leave: { requests: Number(leave.n), approved: Number(leave.approved) },
      payroll: { runs: Number(runs.n), lastRunOn: runs.last },
      reimbursements: {
        all: Number(waiting.n),
        waiting: Number(waiting.waiting),
      },
      salaryAdvances: {
        people: Number(advances.people),
        owedNGN: Math.round(Number(advances.owed)),
      },
      assets: Number(items.n),
      performance: {
        goals: Number(goals.n),
        appraisals: Number(cycles.n) + Number(reviews.n),
      },
      jobs: Number(jobs.n),
      benefits: Number(benefits.n),
    };
  }
}
