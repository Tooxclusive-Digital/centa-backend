import { ApprovalRoutingService } from 'src/common/approvals/approval-routing.service';
import {
  ESCALATION_ROLES,
  stepLabel,
} from 'src/common/approvals/approval-steps';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import pMap from 'p-map';
import {
  approvalSteps,
  approvalWorkflows,
  companies,
  companyRoles,
  employees,
  users,
} from 'src/drizzle/schema';
import { and, eq, inArray, isNull, notInArray, or, sql } from 'drizzle-orm';
import { DRIZZLE, HOT_QUERIES } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { payrollAllowances } from '../schema/payroll-allowances.schema';
import { payrollYtd } from '../schema/payroll-ytd.schema';
import { v4 as uuidv4 } from 'uuid';
import { payroll, payrollApprovals } from '../schema/payroll-run.schema';
import { PayrollSettingsService } from '../settings/payroll-settings.service';
import { CompensationService } from 'src/modules/core/employees/compensation/compensation.service';
import type { User } from 'src/common/types/user.type';
import { format, parseISO } from 'date-fns';
import { TaxService } from '../tax/tax.service';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { PayslipService } from '../payslip/payslip.service';
import { paySlips } from '../schema/payslip.schema';
import { SalaryAdvanceService } from '../salary-advance/salary-advance.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';
import Decimal from 'decimal.js';
import { monthlyPaye } from './paye';
import { endOfPayMonth, startsAfterPayMonth } from './started';
import { leavingIn, shareOfMonth } from './left';
import { expenses } from 'src/modules/expenses/schema/expense.schema';
import { PayrollApprovalEmailService } from 'src/modules/notification/services/payroll-approval.service';
import { ConfigService } from '@nestjs/config';
import { HotQueries } from 'src/drizzle/hot-queries';
import {
  CURRENT_EMPLOYMENT_STATUSES,
  LEAVER_EMPLOYMENT_STATUSES,
} from 'src/modules/core/employees/employment-status';
import { findGaps } from 'src/modules/core/employees/employee-gaps';

// ===== Constants =====
const D_HUNDRED = new Decimal(100);

const toDec = (v: Decimal.Value): Decimal =>
  v instanceof Decimal ? v : new Decimal(v);

type HotRunCache = {
  deductionsByEmp: Map<string, any[]>;
  bonusesByEmp: Map<string, any[]>;
  adjustmentsByEmp: Map<string, any[]>;
  expensesByEmp: Map<string, any[]>;
  payGroupById: Map<string, any>;
  groupAllowByPg: Map<string, any[]>;
};

@Injectable()
export class RunService {
  constructor(
    @InjectQueue('payrollQueue') private payrollQueue: Queue,
    @Inject(DRIZZLE) private readonly db: db,
    @Inject(HOT_QUERIES) private readonly hot: HotQueries,
    private readonly auditService: AuditService,
    private readonly payrollSettingsService: PayrollSettingsService,
    private readonly compensationService: CompensationService,
    private readonly taxService: TaxService,
    private readonly payslipService: PayslipService,
    private readonly salaryAdvanceService: SalaryAdvanceService,
    private readonly pusher: PusherService,
    private readonly payrollApprovalEmailService: PayrollApprovalEmailService,
    private readonly configService: ConfigService,
    private readonly routing: ApprovalRoutingService,
  ) {}

  /**
   * Whether this person can approve a run's waiting step: it's their role,
   * one of the company's payroll fallback roles, or nobody in the step's
   * role can take it today (none, left, on leave with no stand-in, or the
   * one who submitted it) and they're HR or an admin, who cover for them.
   */
  private async mayApproveStep(
    user: User,
    stepRole: string,
    submittedBy: string | null,
    fallbackRoles: string | string[],
  ): Promise<{ allowed: boolean; covering: boolean }> {
    if (stepRole === user.role || fallbackRoles.includes(user.role)) {
      return { allowed: true, covering: false };
    }
    if (
      ESCALATION_ROLES.includes(user.role) &&
      !(await this.routing.roleCovered(user.companyId, stepRole, submittedBy))
    ) {
      return { allowed: true, covering: true };
    }
    return { allowed: false, covering: false };
  }

  /** A pay run, only when it's this company's. */
  private ownRun(runId: string, companyId: string) {
    return and(
      eq(payroll.payrollRunId, runId),
      eq(payroll.companyId, companyId),
    );
  }

  private percentOf(base: Decimal.Value, pct: Decimal.Value): Decimal {
    return toDec(base)
      .mul(toDec(pct))
      .div(D_HUNDRED)
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  }

  private round2(value: Decimal.Value): number {
    return Number(
      toDec(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toFixed(2),
    );
  }

  async calculatePayroll(
    employeeId: string,
    payrollDate: string,
    payrollRunId: string,
    companyId: string,
    userId: string,
    workflowId: string,
    /** Their last day, if they leave in the month being paid. */
    lastDay: string | null = null,
  ) {
    const payrollMonth = format(payrollDate, 'yyyy-MM');

    // 1) Fetch employee & date range
    const employee = await this.compensationService.findAll(employeeId);

    const payrollStart = new Date(`${payrollMonth}-01T00:00:00Z`);
    const startDate = payrollStart;
    const endDate = new Date(payrollStart);
    endDate.setMonth(endDate.getMonth() + 1);
    endDate.setDate(0);

    const startISO = startDate.toISOString().slice(0, 10);

    const isStarter =
      new Date(employee.startDate) >= startDate &&
      new Date(employee.startDate) <= endDate;

    // 2) Parallel fetch — switched to HotQueries for the hot reads
    const [
      advanceDue,
      activeDeductions,
      bonuses,
      payGroupRow,
      payrollSettings,
      groupRows,
      adjustments,
      activeExpenses,
    ] = await Promise.all([
      this.salaryAdvanceService.partDue(employeeId, payrollDate),

      // HOT: employee deductions active around a date
      this.hot.activeDeductions(employeeId, payrollDate),

      // HOT: bonuses this run pays
      this.hot.bonusesToPay(
        employeeId,
        startISO,
        endOfPayMonth(payrollDate),
        payrollDate,
      ),

      // HOT: pay group by id
      this.hot.payGroupById(employee.payGroupId!),

      // unchanged (likely cached in your service)
      this.payrollSettingsService.getAllPayrollSettings(companyId),

      // HOT: group allowances
      this.hot.groupAllowances(employee.payGroupId!),

      // HOT: adjustments exactly on payrollDate
      this.hot.adjustmentsByDate(companyId, employeeId, payrollDate),

      // HOT: approved claims this run pays
      this.hot.claimsToPay(employeeId, endOfPayMonth(payrollDate), payrollDate),
    ]);

    // Split by taxability
    const taxableAdjustments = adjustments.filter((a) => a.taxable);
    const nonTaxableAdjustments = adjustments.filter((a) => !a.taxable);

    const D_ZERO = new Decimal(0);
    const D_HUNDRED = new Decimal(100);

    const totalBonuses = (bonuses || []).reduce(
      (sum, b: any) => sum.plus(toDec(b.amount ?? b.amount_value ?? 0)),
      D_ZERO,
    );

    const bonusesPaid = (bonuses || []).map((b: any) => ({
      id: b.id,
      type: b.bonus_type,
      amount: toDec(b.amount ?? 0).toFixed(2),
    }));

    const totalTaxableAdjustments = taxableAdjustments.reduce(
      (sum, a: any) => sum.plus(toDec(a.amount ?? 0)),
      D_ZERO,
    );

    // 3) Gross salary (monthly)
    let grossPay = toDec(employee.grossSalary).div(12);

    // 3a) Part pay for the month they start or leave in
    const share =
      payrollSettings.enable_proration && (isStarter || lastDay)
        ? shareOfMonth({
            payDate: payrollDate,
            from: isStarter
              ? new Date(employee.startDate).toISOString().slice(0, 10)
              : null,
            to: lastDay,
            method: payrollSettings.proration_method,
          })
        : new Decimal(1);
    grossPay = grossPay.mul(share);

    const grossSalary = grossPay
      .plus(totalBonuses)
      .plus(totalTaxableAdjustments);

    // 4–13) Allowances & BHT
    const globalAllowances = (payrollSettings.allowance_others ?? []) as Array<{
      type: string;
      percentage?: number;
      fixedAmount?: number;
    }>;

    const globalRows = globalAllowances.map((a) => ({
      type: a.type,
      valueType: a.fixedAmount != null ? 'fixed' : ('percentage' as const),
      pct: a.percentage != null ? a.percentage : 0,
      fixed: a.fixedAmount != null ? a.fixedAmount : 0,
    }));

    const merged = [
      ...groupRows,
      ...globalRows.filter((g) => !groupRows.some((gr) => gr.type === g.type)),
    ];

    const basicPct = payrollSettings.basic_percent ?? 50;
    const housingPct = payrollSettings.housing_percent ?? 30;
    const transportPct = payrollSettings.transport_percent ?? 20;

    const pctAllowTotal = merged
      .filter((a) => a.valueType === 'percentage')
      .reduce((sum, a) => sum + Number(a.pct), 0);
    const bhtPctTotal = basicPct + housingPct + transportPct;

    if (bhtPctTotal + pctAllowTotal > 100) {
      throw new BadRequestException(
        `BHT% (${bhtPctTotal}%) + allowance% (${pctAllowTotal}%) exceed 100%.`,
      );
    }

    const fixedAllowances = merged
      .filter((a) => a.valueType === 'fixed')
      .map((a) => ({
        type: a.type,
        // In the month they start or leave these are for the days they work,
        // like the rest of their pay. In full they could be more than it,
        // which stops the whole run.
        fixed: share.mul(Number(a.fixed)).toDecimalPlaces(2).toNumber(),
      }));

    const fixedSum = fixedAllowances.reduce(
      (sum, a) => sum.plus(a.fixed),
      D_ZERO,
    );

    if (fixedSum.gt(grossSalary)) {
      throw new BadRequestException(
        `Fixed allowances (₦${(fixedSum.toNumber() / 100).toFixed(
          2,
        )}) exceed gross salary (₦${(grossSalary.toNumber() / 100).toFixed(
          2,
        )}).`,
      );
    }

    const budget = grossSalary.minus(fixedSum);

    const percentOf = (base: Decimal, pct: number | Decimal) =>
      new Decimal(base)
        .mul(pct)
        .div(100)
        .toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

    let basicAmt = percentOf(budget, basicPct);
    const housingAmt = percentOf(budget, housingPct);
    const transportAmt = percentOf(budget, transportPct);

    const pctAllowances = merged
      .filter((a) => a.valueType === 'percentage')
      .map((a) => ({
        type: a.type,
        amount: toDec(a.pct ?? 0)
          .div(D_HUNDRED)
          .mul(budget)
          .toDecimalPlaces(2, Decimal.ROUND_HALF_UP),
      }));

    merged.sort((a, b) => a.type.localeCompare(b.type));

    const payrollAllowancesData = [
      ...fixedAllowances.map((a) => ({
        allowanceType: a.type,
        allowanceAmount: a.fixed,
      })),
      ...pctAllowances.map((a) => ({
        allowanceType: a.type,
        allowanceAmount: a.amount,
      })),
    ];

    const sumBHT = basicAmt.plus(housingAmt).plus(transportAmt);
    const sumPct = pctAllowances.reduce((s, a) => s.plus(a.amount), D_ZERO);
    const totalUsed = sumBHT.plus(sumPct).plus(fixedSum);
    const diff = grossSalary.minus(totalUsed);
    basicAmt = basicAmt.plus(diff);

    // 14) Statutory + PAYE
    const payGroupSettings = payGroupRow || {};

    const bhtTotal = basicAmt.plus(housingAmt).plus(transportAmt);

    const empPct = toDec(payrollSettings.default_pension_employee_percent || 8);
    const erPct = toDec(payrollSettings.default_pension_employer_percent || 10);
    const nhfPct = toDec(payrollSettings.nhf_percent || 2.5);

    const applyPension = Boolean(
      payGroupSettings.applyPension ?? payrollSettings.apply_pension ?? false,
    );

    const applyNHF = Boolean(
      (payGroupSettings.applyNhf ?? payrollSettings.apply_nhf ?? false) &&
        employee.applyNhf,
    );

    const employeePensionContribution = applyPension
      ? percentOf(bhtTotal, empPct)
      : D_ZERO;

    const employerPensionContribution = applyPension
      ? percentOf(bhtTotal, erPct)
      : D_ZERO;

    const nhfContribution = applyNHF ? percentOf(basicAmt, nhfPct) : D_ZERO;

    const applyPAYE = payrollSettings.apply_paye ?? true;

    let monthlyPAYE = D_ZERO;
    let monthlyTaxableIncome = D_ZERO;

    if (applyPAYE) {
      // Bonuses and adjustments come once, so they're one month's pay in the
      // year, not twelve. Allowances paid as a percentage are the only part of
      // them that pension leaves out; what's left over goes to basic.
      const once = totalBonuses.plus(totalTaxableAdjustments);
      const oncePension = applyPension
        ? percentOf(percentOf(once, 100 - pctAllowTotal), empPct)
        : D_ZERO;
      const onceNhf = applyNHF
        ? percentOf(
            percentOf(once, 100 - pctAllowTotal - housingPct - transportPct),
            nhfPct,
          )
        : D_ZERO;
      const month = monthlyPaye({
        usual: {
          gross: grossPay,
          pension: employeePensionContribution.minus(oncePension),
          nhf: nhfContribution.minus(onceNhf),
        },
        once: { gross: once, pension: oncePension, nhf: onceNhf },
        annualRent: employee.annualRent,
      });
      monthlyPAYE = month.paye;
      monthlyTaxableIncome = month.taxableIncome;
    }

    // Custom & non-taxable
    const deductionBreakdown: { typeId: string; amount: string }[] = [];

    const totalPostTaxDeductions = (activeDeductions || []).reduce(
      (sum, d: any) => {
        const rateType = d.rateType ?? d.rate_type ?? 'fixed';
        const rateValue = toDec(d.rateValue ?? d.rate_value ?? 0);
        const typeId =
          d.deductionTypeId ?? d.deduction_type_id ?? d.deduction_type ?? '';

        const value =
          rateType === 'percentage'
            ? grossSalary.mul(rateValue).div(D_HUNDRED)
            : rateValue;

        deductionBreakdown.push({
          typeId,
          amount: value.toFixed(2),
        });

        return sum.plus(value);
      },
      D_ZERO,
    );
    const totalNonTaxable = nonTaxableAdjustments.reduce(
      (sum, a) => sum.plus(a.amount || 0),
      D_ZERO,
    );

    const reimbursedTotal = activeExpenses.reduce(
      (sum, expense) => sum.plus(toDec(expense.amount || 0)),
      D_ZERO,
    );

    const reimbursedExpenses = activeExpenses.map((expense) => ({
      id: expense.id,
      expenseName: expense.category,
      amount: toDec(expense.amount || 0).toFixed(2),
    }));

    const totalDeductions = monthlyPAYE
      .plus(employeePensionContribution)
      .plus(nhfContribution)
      .plus(totalPostTaxDeductions);

    // Bonuses are already in the gross, so they aren't added again.
    const payBeforeAdvance = Decimal.max(
      grossSalary
        .plus(totalNonTaxable)
        .plus(reimbursedTotal)
        .minus(totalDeductions),
      D_ZERO,
    ).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

    // Only what their pay covers is taken, and only that is repaid.
    const advanceTaken = Decimal.min(advanceDue, payBeforeAdvance);
    const netSalary = payBeforeAdvance.minus(advanceTaken);

    // ---------- UPSERT + minimal deletes (allowances only) ----------
    const savedPayroll = await this.db.transaction(async (trx) => {
      const multi = payrollSettings.multi_level_approval;
      const approvalStatus = multi ? 'pending' : 'approved';
      const approvalDate = multi ? null : new Date().toISOString();
      const approvalRemarks = multi ? null : 'Auto-approved';

      const [inserted] = await trx
        .insert(payroll)
        .values({
          payrollRunId,
          employeeId,
          companyId,
          basic: basicAmt.toFixed(2),
          housing: housingAmt.toFixed(2),
          transport: transportAmt.toFixed(2),
          grossSalary: grossSalary.toFixed(2),
          pensionContribution: employeePensionContribution.toFixed(2),
          employerPensionContribution: employerPensionContribution.toFixed(2),
          bonuses: totalBonuses.toFixed(2),
          bonusItems: bonusesPaid,
          nhfContribution: nhfContribution.toFixed(2),
          payeTax: monthlyPAYE.toFixed(2),
          voluntaryDeductions: deductionBreakdown,
          totalDeductions: totalDeductions.toFixed(2),
          taxableIncome: monthlyTaxableIncome.toFixed(2),
          netSalary: netSalary.toFixed(2),
          salaryAdvance: advanceTaken.toFixed(2),
          reimbursements: reimbursedExpenses,
          payrollDate,
          payrollMonth,
          approvalStatus,
          approvalDate,
          approvalRemarks,
          requestedBy: userId,
          workflowId,
          currentStep: multi ? 0 : 1,
          isStarter: !!isStarter,
          isLeaver: !!lastDay,
          updatedAt: sql`now()`,
        })
        .onConflictDoUpdate({
          target: [payroll.employeeId, payroll.payrollDate, payroll.companyId],
          set: {
            payrollRunId: sql`EXCLUDED.payroll_run_id`,
            basic: sql`EXCLUDED.basic`,
            housing: sql`EXCLUDED.housing`,
            transport: sql`EXCLUDED.transport`,
            grossSalary: sql`EXCLUDED.gross_salary`,
            pensionContribution: sql`EXCLUDED.pension_contribution`,
            employerPensionContribution: sql`EXCLUDED.employer_pension_contribution`,
            bonuses: sql`EXCLUDED.bonuses`,
            bonusItems: sql`EXCLUDED.bonus_items`,
            nhfContribution: sql`EXCLUDED.nhf_contribution`,
            payeTax: sql`EXCLUDED.paye_tax`,
            voluntaryDeductions: sql`EXCLUDED.voluntary_deductions`,
            totalDeductions: sql`EXCLUDED.total_deductions`,
            taxableIncome: sql`EXCLUDED.taxable_income`,
            netSalary: sql`EXCLUDED.net_salary`,
            salaryAdvance: sql`EXCLUDED.salary_advance`,
            reimbursements: sql`EXCLUDED.reimbursements`,
            approvalStatus: sql`EXCLUDED.approval_status`,
            approvalDate: sql`EXCLUDED.approval_date`,
            approvalRemarks: sql`EXCLUDED.approval_remarks`,
            requestedBy: sql`EXCLUDED.requested_by`,
            workflowId: sql`EXCLUDED.workflow_id`,
            currentStep: sql`EXCLUDED.current_step`,
            isStarter: sql`EXCLUDED.is_starter`,
            isLeaver: sql`EXCLUDED.is_leaver`,
            updatedAt: sql`now()`,
            payrollMonth: sql`EXCLUDED.payroll_month`,
          },
        })
        .returning()
        .execute();

      // YTD refresh (can also upsert if you add a unique)
      await trx
        .delete(payrollYtd)
        .where(
          and(
            eq(payrollYtd.employeeId, employeeId),
            eq(payrollYtd.payrollDate, payrollDate),
            eq(payrollYtd.companyId, companyId),
          ),
        )
        .execute();

      await trx
        .insert(payrollYtd)
        .values({
          employeeId,
          payrollMonth,
          payrollDate,
          payrollId: inserted.id,
          companyId,
          year: new Date().getFullYear(),
          grossSalary: grossSalary.toFixed(2),
          netSalary: netSalary.toFixed(2),
          totalDeductions: totalDeductions.toFixed(2),
          bonuses: totalBonuses.toFixed(2),
          PAYE: monthlyPAYE.toFixed(2),
          pension: employeePensionContribution.toFixed(2),
          employerPension: employerPensionContribution.toFixed(2),
          nhf: nhfContribution.toFixed(2),
          basic: basicAmt.toFixed(2),
          housing: housingAmt.toFixed(2),
          transport: transportAmt.toFixed(2),
        })
        .execute();

      // Refresh allowances for this run+employee
      await trx
        .delete(payrollAllowances)
        .where(
          and(
            eq(payrollAllowances.payrollId, payrollRunId),
            eq(payrollAllowances.employeeId, employeeId),
          ),
        )
        .execute();

      if (payrollAllowancesData.length > 0) {
        await trx
          .insert(payrollAllowances)
          .values(
            payrollAllowancesData.map((a) => ({
              payrollId: inserted.payrollRunId,
              allowance_type: a.allowanceType,
              allowanceAmount: toDec(a.allowanceAmount).toFixed(2),
              employeeId: inserted.employeeId,
            })),
          )
          .execute();
      }

      // HOT: employee name from prepared stmt
      const [empRow] = await trx
        .select({
          firstName: employees.firstName,
          lastName: employees.lastName,
        })
        .from(employees)
        .where(eq(employees.id, inserted.employeeId))
        .limit(1);

      const fullName = empRow ? `${empRow.firstName} ${empRow.lastName}` : '';

      return { ...inserted, name: fullName };
    });

    return savedPayroll;
  }

  /**
   * Everyone on the staff list, current and former, with where they stand in
   * the month a date falls in (see leavingIn). The last day of someone working
   * out their notice is on their offboarding until it passes.
   */
  private async peopleFor(companyId: string, payDate: string, groupId = '') {
    const people = await this.db
      .select({
        id: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
        employmentStatus: employees.employmentStatus,
        payGroupId: employees.payGroupId,
        startDate: employees.employmentStartDate,
        endDate: sql<
          string | null
        >`to_char(employees.employment_end_date, 'YYYY-MM-DD')`,
        offboardingDate: sql<string | null>`(
          select left(t.termination_date, 10) from termination_sessions t
          where t.employee_id = employees.id
            and t.applied_at is null
            and t.status in ('in_progress', 'completed')
          order by t.started_at desc
          limit 1
        )`,
        hasSalary: sql<boolean>`exists (
          select 1 from employee_compensations c
          where c.employee_id = employees.id
        )`,
      })
      .from(employees)
      .where(
        and(
          eq(employees.companyId, companyId),
          inArray(employees.employmentStatus, [
            ...CURRENT_EMPLOYMENT_STATUSES,
            ...LEAVER_EMPLOYMENT_STATUSES,
          ]),
          groupId ? eq(employees.payGroupId, groupId) : undefined,
        ),
      )
      .execute();
    return people.map((person) => ({
      ...person,
      leaving: leavingIn(person, payDate),
    }));
  }

  /**
   * Who to sort out before a run on this date: people it would leave out (no
   * salary yet, or still onboarding after their start date), then people it
   * pays who have no pay group or no bank account to pay into. People who
   * start after that month have nothing to sort out yet, so they're apart.
   */
  async readiness(companyId: string, date?: string) {
    const payDate = /^\d{4}-\d{2}-\d{2}/.test(date ?? '')
      ? date!.slice(0, 10)
      : new Date().toISOString().slice(0, 10);
    const [gaps, staff] = await Promise.all([
      findGaps(this.db, companyId, [
        ...CURRENT_EMPLOYMENT_STATUSES,
        ...LEAVER_EMPLOYMENT_STATUSES,
        'onboarding',
      ]),
      this.peopleFor(companyId, payDate),
    ]);
    const gone = new Set(
      staff.filter((p) => p.leaving.is === 'left').map((p) => p.id),
    );
    const everyone = gaps.filter((person) => !gone.has(person.id));
    const startsLater = (person: (typeof everyone)[number]) =>
      startsAfterPayMonth(person.employmentStartDate, payDate);
    const people = everyone.filter((person) => !startsLater(person));

    const toFix = people.flatMap((person) => {
      const onboarding = person.employmentStatus === 'onboarding';
      if (onboarding && person.employmentStartDate.slice(0, 10) > payDate) {
        return [];
      }
      const missing = person.missing.filter(
        (gap) =>
          gap === 'salary' || gap === 'payGroup' || gap === 'bankAccount',
      );
      if (!onboarding && !missing.length) return [];
      return [
        {
          id: person.id,
          name: `${person.firstName} ${person.lastName}`,
          email: person.email,
          jobRole: person.jobRole,
          department: person.department,
          missing,
          onboarding,
          leftOut: onboarding || !person.hasSalaryRecord,
        },
      ];
    });

    return {
      payDate,
      /** People the run would pay. */
      ready: people.filter(
        (person) =>
          person.employmentStatus !== 'onboarding' && person.hasSalaryRecord,
      ).length,
      leftOut: toFix.filter((person) => person.leftOut).length,
      /** Not in the run because their first day is after its month. */
      startLater: everyone.filter(startsLater).map((person) => ({
        id: person.id,
        name: `${person.firstName} ${person.lastName}`,
        startDate: person.employmentStartDate.slice(0, 10),
      })),
      people: toFix.sort((a, b) => Number(b.leftOut) - Number(a.leftOut)),
    };
  }

  async calculatePayrollForCompany(
    user: User,
    payrollDate: string,
    groupId?: string,
  ) {
    const companyId = user.companyId;

    // 1) Who are we paying? Everyone employed for any of the month, including
    // people on probation or leave and those who leave during it.
    const allEmployees = await this.peopleFor(companyId, payrollDate, groupId);
    const gone = allEmployees.filter((e) => e.leaving.is === 'left');
    const current = allEmployees.filter((e) => e.leaving.is !== 'left');

    if (current.length === 0) {
      throw new BadRequestException(
        `No current employees found for company ${companyId}${groupId ? ` in group ${groupId}` : ''}`,
      );
    }

    // Nobody is paid for a month before the one they start in.
    const notStarted = current.filter((e) =>
      startsAfterPayMonth(e.startDate, payrollDate),
    );
    const started = current.filter((e) => !notStarted.includes(e));
    if (started.length === 0) {
      throw new BadRequestException(
        'Nobody has started by the end of this month, so there’s nobody to pay.',
      );
    }

    // People can be added before their pay is agreed. They're left out, and
    // listed before the run (see readiness), rather than stopping it.
    const employeesList = started.filter((e) => e.hasSalary);
    const leftOut = started
      .filter((e) => !e.hasSalary)
      .map((e) => ({ id: e.id, name: `${e.firstName} ${e.lastName}` }));

    if (employeesList.length === 0) {
      throw new BadRequestException(
        'Nobody has a salary yet. Add at least one person’s salary, then run payroll.',
      );
    }

    // 2) Global settings & run id
    const payrollSettings =
      await this.payrollSettingsService.getAllPayrollSettings(companyId);
    const multi = payrollSettings.multi_level_approval;
    const chain = payrollSettings.approver_chain || '[]';

    // existing run for this company/date?
    const existingRows = await this.db
      .select()
      .from(payroll)
      .where(
        and(
          eq(payroll.companyId, companyId),
          eq(payroll.payrollDate, payrollDate),
        ),
      )
      .execute();

    // What's been paid stays as it was: its payslips, claims and tax are done.
    if (existingRows.some((row) => row.paymentStatus === 'paid')) {
      throw new BadRequestException(
        `Payroll for ${format(parseISO(payrollDate.slice(0, 10)), 'd MMMM yyyy')} has already been paid, so it can’t be worked out again. Choose another pay date.`,
      );
    }

    const existingRun = existingRows.at(0);
    const payrollRunId = existingRun?.payrollRunId ?? uuidv4();

    if (existingRun) {
      await this.takeOutOfRun(
        companyId,
        payrollRunId,
        payrollDate,
        [...notStarted, ...gone].map((e) => e.id),
      );
    }

    // 3) Approval workflow bootstrap (unchanged)
    let [workflow] = await this.db
      .select()
      .from(approvalWorkflows)
      .where(
        and(
          eq(approvalWorkflows.companyId, companyId),
          eq(approvalWorkflows.entityId, payrollRunId),
          eq(approvalWorkflows.entityDate, payrollDate),
        ),
      )
      .execute();

    if (!workflow) {
      [workflow] = await this.db
        .insert(approvalWorkflows)
        .values({
          name: 'Payroll Run',
          companyId,
          entityId: payrollRunId,
          entityDate: payrollDate,
        })
        .returning()
        .execute();
    }

    const workflowId = workflow.id;

    const existingSteps = await this.db
      .select()
      .from(approvalSteps)
      .where(eq(approvalSteps.workflowId, workflowId))
      .execute();

    if (existingSteps.length === 0) {
      const steps = multi
        ? chain.reverse().map((role: any, idx: number) => ({
            workflowId,
            sequence: idx + 1,
            role,
            minApprovals: 1,
            maxApprovals: 1,
            createdAt: new Date(),
          }))
        : [
            {
              workflowId,
              sequence: 1,
              role: payrollSettings.approver ?? 'payroll_specialist',
              status: 'approved',
              minApprovals: 1,
              maxApprovals: 1,
              createdAt: new Date(),
            },
          ];

      const createdSteps = await this.db
        .insert(approvalSteps)
        .values(steps)
        .returning({ id: approvalSteps.id })
        .execute();

      await this.db
        .insert(payrollApprovals)
        .values(
          employeesList.map(() => ({
            payrollRunId,
            stepId: createdSteps[0].id,
            actorId: user.id,
            action: 'pending',
            remarks: 'Pending approval',
            createdAt: new Date(),
          })),
        )
        .execute();
    }

    if (!multi) {
      const [step] = await this.db
        .select()
        .from(approvalSteps)
        .where(
          and(
            eq(approvalSteps.workflowId, workflowId),
            eq(approvalSteps.sequence, 1),
          ),
        )
        .execute();

      if (step) {
        await this.db
          .insert(payrollApprovals)
          .values({
            payrollRunId,
            stepId: step.id,
            actorId: user.id,
            action: 'approved',
            remarks: 'Auto-approved',
            createdAt: new Date(),
          })
          .execute();
      }
    }

    // ----------------- NEW: batch prefetch of *hot* data -----------------
    const empIds = employeesList.map((e) => e.id);
    const payGroupIds = Array.from(
      new Set(
        employeesList.map((e) => e.payGroupId).filter(Boolean) as string[],
      ),
    );

    // derive month window (yyyy-MM-dd boundaries) once
    const month = payrollDate.slice(0, 7); // 'YYYY-MM'
    const startISO = `${month}-01`;

    // Call your batch prepared statements (names mirror your single-emp ones).
    // Implement these inside your HotQueries using named prepared statements + WHERE … IN (…) batching.
    const [
      deductionsRows,
      bonusesRows,
      payGroupsRows,
      groupAllowRows,
      adjustmentsRows,
      expensesRows,
    ] = await Promise.all([
      this.hot.activeDeductionsForMany(empIds, payrollDate), // -> [{employee_id, ...}, ...]
      this.hot.bonusesToPayForMany(
        empIds,
        startISO,
        endOfPayMonth(payrollDate),
        payrollDate,
      ), // -> [{employee_id, ...}, ...]
      this.hot.payGroupsByIds(payGroupIds), // -> [{id: pay_group_id, ...}, ...]
      this.hot.groupAllowancesForPayGroups(payGroupIds), // -> [{pay_group_id, ...}, ...]
      this.hot.adjustmentsByDateForMany(companyId, empIds, payrollDate), // -> [{employee_id, ...}, ...]
      this.hot.claimsToPayForMany(
        empIds,
        endOfPayMonth(payrollDate),
        payrollDate,
      ), // -> [{employee_id, ...}, ...]
    ]);

    // Build lookup maps the `this.hot` layer can read without querying again.
    const toMapArray = <T extends Record<string, any>>(
      rows: T[],
      key: string,
    ) => {
      const m = new Map<string, T[]>();
      for (const r of rows) {
        const k = String(r[key]);
        const arr = m.get(k);
        if (arr) arr.push(r);
        else m.set(k, [r]);
      }
      return m;
    };

    const deductionsByEmp = toMapArray(deductionsRows, 'employee_id');
    const bonusesByEmp = toMapArray(bonusesRows, 'employee_id');
    const adjustmentsByEmp = toMapArray(adjustmentsRows, 'employee_id');
    const expensesByEmp = toMapArray(expensesRows, 'employee_id');

    const payGroupById = new Map<string, any>(
      payGroupsRows.map((r: any) => [String(r.id), r]),
    );

    const groupAllowByPg = toMapArray(groupAllowRows, 'pay_group_id');

    const runCache: HotRunCache = {
      deductionsByEmp,
      bonusesByEmp,
      adjustmentsByEmp,
      expensesByEmp,
      payGroupById,
      groupAllowByPg,
    };

    // Prime the hot layer with this run’s cache so calculatePayroll() won’t hit the DB for these.
    // (this is a trivial in-memory Map; clear it after the run)
    this.hot.setRunCache(runCache);

    try {
      // 4) Calculate (reusing your unchanged per-employee method)
      const payrollResults = await pMap(
        employeesList,
        async (employee) =>
          this.calculatePayroll(
            employee.id,
            payrollDate,
            payrollRunId,
            companyId,
            user.id,
            workflowId,
            employee.leaving.is === 'leaving' ? employee.leaving.lastDay : null,
          ),
        { concurrency: 12 }, // you can tune this
      );

      if (!multi) {
        await this.payslipService.generatePayslipsForCompany(
          companyId,
          payrollResults[0].payrollMonth,
        );
      }

      return {
        payrollRunId,
        payrollDate,
        employeeCount: employeesList.length,
        /** Current staff with no salary yet. */
        leftOut,
        approvalWorkflowId: workflowId,
      };
    } finally {
      // Always clear to avoid cross-request bleed
      this.hot.clearRunCache();
    }
  }

  /**
   * Removes people from a run worked out earlier, such as someone whose start
   * date has since moved to a later month, or who turns out to have left
   * before this one. What's been paid stays.
   */
  private async takeOutOfRun(
    companyId: string,
    payrollRunId: string,
    payrollDate: string,
    employeeIds: string[],
  ) {
    if (!employeeIds.length) return;
    await this.db.transaction(async (trx) => {
      // Their payslip, tax and year-to-date rows go with the payroll row.
      const removed = await trx
        .delete(payroll)
        .where(
          and(
            eq(payroll.companyId, companyId),
            eq(payroll.payrollRunId, payrollRunId),
            eq(payroll.payrollDate, payrollDate),
            inArray(payroll.employeeId, employeeIds),
            sql`coalesce(${payroll.paymentStatus}, '') <> 'paid'`,
          ),
        )
        .returning({ employeeId: payroll.employeeId })
        .execute();
      if (!removed.length) return;
      await trx
        .delete(payrollAllowances)
        .where(
          and(
            eq(payrollAllowances.payrollId, payrollRunId),
            inArray(
              payrollAllowances.employeeId,
              removed.map((row) => row.employeeId),
            ),
          ),
        )
        .execute();
    });
  }

  async getPayrollSummaryByRunId(runId: string, companyId: string) {
    // Pull everything you already persisted in `payroll`
    const rows = await this.db
      .select({
        employeeId: payroll.employeeId,
        payrollRunId: payroll.payrollRunId,
        payrollDate: payroll.payrollDate,
        payrollMonth: payroll.payrollMonth,

        basic: payroll.basic,
        housing: payroll.housing,
        transport: payroll.transport,
        grossSalary: payroll.grossSalary,
        netSalary: payroll.netSalary,

        bonuses: payroll.bonuses,
        payeTax: payroll.payeTax,
        pensionContribution: payroll.pensionContribution,
        employerPensionContribution: payroll.employerPensionContribution,
        nhfContribution: payroll.nhfContribution,

        totalDeductions: payroll.totalDeductions,
        taxableIncome: payroll.taxableIncome,
        salaryAdvance: payroll.salaryAdvance,

        reimbursements: payroll.reimbursements,
        voluntaryDeductions: payroll.voluntaryDeductions,

        isStarter: payroll.isStarter,
        isLeaver: payroll.isLeaver,
        approvalStatus: payroll.approvalStatus,

        firstName: employees.firstName,
        lastName: employees.lastName,
      })
      .from(payroll)
      .leftJoin(employees, eq(employees.id, payroll.employeeId))
      .where(
        and(eq(payroll.payrollRunId, runId), eq(payroll.companyId, companyId)),
      )
      .execute();

    const out = rows.map((r) => {
      const name = [r.firstName, r.lastName].filter(Boolean).join(' ');

      return {
        employeeId: r.employeeId,
        payrollRunId: r.payrollRunId,
        payrollDate: r.payrollDate,
        payrollMonth: r.payrollMonth,
        name,
        isStarter: Boolean(r.isStarter),
        isLeaver: Boolean(r.isLeaver),

        basic: r.basic,
        housing: r.housing,
        transport: r.transport,
        grossSalary: r.grossSalary,
        netSalary: r.netSalary,

        bonuses: r.bonuses,
        payeTax: r.payeTax,
        pensionContribution: r.pensionContribution,
        employerPensionContribution: r.employerPensionContribution,
        nhfContribution: r.nhfContribution,

        totalDeductions: r.totalDeductions,
        taxableIncome: r.taxableIncome,
        salaryAdvance: r.salaryAdvance,

        reimbursements: r.reimbursements ?? [],
        voluntaryDeductions: r.voluntaryDeductions ?? [],

        approvalStatus: r.approvalStatus,
      };
    });

    // Optional: sort by name (or whatever the UI expects)
    out.sort((a, b) => a.name.localeCompare(b.name));

    return out;
  }

  async findOnePayRun(runId: string, companyId: string) {
    // 1) Verify it exists
    const exists = await this.db
      .select()
      .from(payroll)
      .where(
        and(eq(payroll.payrollRunId, runId), eq(payroll.companyId, companyId)),
      )
      .execute();
    if (!exists.length) {
      throw new BadRequestException(`Payroll run ${runId} not found`);
    }

    // 2) Fetch all rows + join employee names & status
    const rows = await this.db
      .select({
        employeeId: payroll.employeeId,
        grossSalary: payroll.grossSalary,
        netSalary: payroll.netSalary,
        payeTax: payroll.payeTax,
        pensionContribution: payroll.pensionContribution,
        employerPensionContribution: payroll.employerPensionContribution,
        nhfContribution: payroll.nhfContribution,
        approvalStatus: payroll.approvalStatus,
        paymentStatus: payroll.paymentStatus,
        firstName: employees.firstName,
        lastName: employees.lastName,
        payrollRunId: payroll.payrollRunId,
        additionalDeductions: payroll.customDeductions,
        taxableIncome: payroll.taxableIncome,
        salaryAdvance: payroll.salaryAdvance,
        payrollMonth: payroll.payrollMonth,
        payrollDate: payroll.payrollDate,
        bonuses: payroll.bonuses,
        voluntaryDeductions: payroll.voluntaryDeductions,
        payslip_id: paySlips.id,
        payslip_pdf_url: paySlips.pdfUrl,
        reimbursements: payroll.reimbursements,
      })
      .from(payroll)
      .innerJoin(employees, eq(payroll.employeeId, employees.id))
      .leftJoin(paySlips, eq(paySlips.payrollId, payroll.id))
      .where(
        and(eq(payroll.payrollRunId, runId), eq(payroll.companyId, companyId)),
      )
      .execute();

    // 3) Aggregate metrics
    const totalCostOfPayroll = rows.reduce((sum, r) => {
      const grossSalary = Number(r.grossSalary);
      const employerPension = Number(r.employerPensionContribution);

      // Sum reimbursements for this row:
      const reimbursementsArray = Array.isArray(r.reimbursements)
        ? r.reimbursements
        : [];
      const reimbursementTotal = reimbursementsArray.reduce((acc, item) => {
        return acc + Number(item.amount || 0);
      }, 0);

      return sum + grossSalary + employerPension + reimbursementTotal;
    }, 0);

    const totalPensionContribution = rows.reduce(
      (sum, r) => sum + Number(r.pensionContribution),
      0,
    );
    const totalPAYE = rows.reduce((sum, r) => sum + Number(r.payeTax), 0);

    const totalNHFContribution = rows.reduce(
      (sum, r) => sum + Number(r.nhfContribution),
      0,
    );

    // 4) Map to per-employee DTOs
    const employeesDto = rows.map((r) => ({
      employeeId: r.employeeId,
      name: `${r.firstName} ${r.lastName}`,
      grossSalary: Number(r.grossSalary),
      netSalary: Number(r.netSalary),
      approvalStatus: r.approvalStatus,
      paymentStatus: r.paymentStatus,
      payeTax: Number(r.payeTax),
      pensionContribution: Number(r.pensionContribution),
      nhfContribution: Number(r.nhfContribution),
      employerPensionContribution: Number(r.employerPensionContribution),
      additionalDeductions: Number(r.additionalDeductions),
      taxableIncome: Number(r.taxableIncome),
      salaryAdvance: Number(r.salaryAdvance),
      payrollMonth: r.payrollMonth,
      payrollRunId: r.payrollRunId,
      payrollDate: r.payrollDate,
      bonuses: Number(r.bonuses),
      voluntaryDeductions: r.voluntaryDeductions,
      payslip_id: r.payslip_id,
      payslip_pdf_url: r.payslip_pdf_url,
      reimbursements: r.reimbursements,
    }));

    return {
      totalCostOfPayroll,
      totalPensionContribution,
      totalPAYE,
      totalNHFContribution,
      payrollRunId: rows[0].payrollRunId,
      employees: await this.payslipService.withPdfLinks(employeesDto),
    };
  }

  /**
   * Emails everyone who approves at a step: each current user with the
   * step's role. A failed email doesn't stop the others or the approval.
   */
  private async emailStepApprovers(
    companyId: string,
    runId: string,
    stepRole: string,
    payrollDate: string,
    submittedBy?: string | null,
  ) {
    // Whoever acts for the role today: HR when nobody in it can.
    const role = await this.routing.coverRole(companyId, stepRole, submittedBy);
    const approvers = await this.db
      .select({
        email: users.email,
        name: sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`,
        companyName: companies.name,
      })
      .from(users)
      .innerJoin(companyRoles, eq(users.companyRoleId, companyRoles.id))
      .innerJoin(companies, eq(users.companyId, companies.id))
      .leftJoin(employees, eq(employees.userId, users.id))
      .where(
        and(
          eq(users.companyId, companyId),
          eq(
            companyRoles.name,
            role as (typeof companyRoles.$inferSelect)['name'],
          ),
          // People who've left don't approve.
          or(
            isNull(employees.id),
            notInArray(employees.employmentStatus, [
              ...LEAVER_EMPLOYMENT_STATUSES,
            ]),
          ),
        ),
      )
      .execute();

    const url = `${this.configService.get('CLIENT_DASHBOARD_URL')}/payroll/payroll-approval/${runId}`;
    const parsed = new Date(payrollDate);
    const month = Number.isNaN(parsed.getTime())
      ? payrollDate
      : format(parsed, 'MMMM yyyy');

    for (const approver of approvers) {
      try {
        await this.payrollApprovalEmailService.sendApprovalEmail(
          approver.email,
          approver.name,
          url,
          month,
          approver.companyName,
        );
      } catch {
        // Logged by the email service; carry on with the rest.
      }
    }
    return approvers.length;
  }

  async sendForApproval(runId: string, user: User, remarks?: string) {
    const actorId = user.id;
    // 1) make sure that run exists
    const existing = await this.db
      .select()
      .from(payroll)
      .where(this.ownRun(runId, user.companyId))
      .limit(1)
      .execute();

    if (existing.length === 0) {
      throw new NotFoundException(`No payroll found for run ${runId}`);
    }

    // 1.1) check if already submitted
    if (existing[0].approvalStatus === 'submitted') {
      throw new BadRequestException(
        `Payroll run already submitted on ${existing[0].lastApprovalAt}`,
      );
    }

    // 1.2) check if already approved
    if (existing[0].approvalStatus === 'approved') {
      throw new BadRequestException(
        `Payroll run already approved on ${existing[0].approvalDate}`,
      );
    }

    const now = new Date();

    // 2) update all rows in that run to "submitted"
    const { numUpdatedRows } = await this.db
      .update(payroll)
      .set({
        approvalStatus: 'submitted', // or whatever your “awaiting” state is called
        lastApprovalAt: now,
        lastApprovedBy: actorId, // track who submitted
      })
      .where(eq(payroll.payrollRunId, runId))
      .execute();

    // 3) record the action in the approvals log
    await this.db
      .update(payrollApprovals)
      .set({
        action: 'submitted',
        remarks: remarks ?? '',
      })
      .where(
        and(
          eq(payrollApprovals.payrollRunId, existing[0].id),
          eq(payrollApprovals.actorId, actorId),
        ),
      )
      .execute();

    const payrollSettings =
      await this.payrollSettingsService.getAllPayrollSettings(
        existing[0].companyId,
      );

    // 4) Email everyone who approves first: the first pending step's role.
    const steps = existing[0].workflowId
      ? await this.db
          .select({ role: approvalSteps.role, status: approvalSteps.status })
          .from(approvalSteps)
          .where(eq(approvalSteps.workflowId, existing[0].workflowId))
          .orderBy(approvalSteps.sequence)
          .execute()
      : [];
    const firstRole =
      steps.find((step) => step.status === 'pending')?.role ??
      (payrollSettings.multi_level_approval
        ? payrollSettings.approver_chain?.slice().reverse()[0]
        : payrollSettings.approver);

    if (firstRole) {
      await this.emailStepApprovers(
        existing[0].companyId,
        runId,
        firstRole,
        existing[0].payrollDate,
        actorId,
      );
    }

    return { updatedCount: numUpdatedRows };
  }

  async approvePayrollRun(runId: string, user: User, remarks?: string) {
    const [payrollRow] = await this.db
      .select({
        payrollRunId: payroll.payrollRunId,
        workflowId: payroll.workflowId,
        approvalStatus: payroll.approvalStatus,
        approvalDate: payroll.approvalDate,
        payrollDate: payroll.payrollDate,
        requestedBy: payroll.requestedBy,
      })
      .from(payroll)
      .where(this.ownRun(runId, user.companyId))
      .limit(1)
      .execute();

    if (!payrollRow) {
      throw new NotFoundException(`No payroll found for run ${runId}`);
    }

    if (payrollRow.approvalStatus === 'approved') {
      throw new BadRequestException(
        `Payroll run already approved on ${payrollRow.approvalDate}`,
      );
    }

    // 2) Get all approval steps
    const steps = await this.db
      .select({
        id: approvalSteps.id,
        sequence: approvalSteps.sequence,
        role: approvalSteps.role,
        status: approvalSteps.status,
      })
      .from(approvalSteps)
      .where(eq(approvalSteps.workflowId, payrollRow.workflowId))
      .orderBy(approvalSteps.sequence)
      .execute();

    if (steps.length === 0) {
      throw new BadRequestException(`No approval steps configured`);
    }

    // 3) Find current step (first pending)
    const currentStep = steps.find((s) => s.status === 'pending');
    if (!currentStep) {
      throw new BadRequestException(`No pending steps left to approve`);
    }

    const payrollSettings =
      await this.payrollSettingsService.getAllPayrollSettings(user.companyId);
    const fallbackRoles = payrollSettings.approval_fallback || '[]';
    const { allowed } = await this.mayApproveStep(
      user,
      currentStep.role,
      payrollRow.requestedBy,
      fallbackRoles,
    );
    if (!allowed) {
      throw new BadRequestException(
        `Only ${stepLabel(currentStep.role)} can approve this step.`,
      );
    }

    // 5) Approve the current step
    await this.db
      .update(approvalSteps)
      .set({ status: 'approved' })
      .where(eq(approvalSteps.id, currentStep.id))
      .execute();

    // 6) Log approval in audit
    await this.db.insert(payrollApprovals).values({
      payrollRunId: runId,
      actorId: user.id,
      action: 'approved',
      remarks: remarks ?? '',
      stepId: currentStep.id,
    });

    // 7) If this was the last step, mark payroll as approved
    const allApproved = steps.every(
      (s) => s.id === currentStep.id || s.status === 'approved',
    );

    if (allApproved) {
      const now = new Date();
      const result = await this.db
        .update(payroll)
        .set({
          approvalStatus: 'approved',
          approvalDate: now.toDateString(),
          lastApprovalAt: now,
          lastApprovedBy: user.id,
        })
        .where(eq(payroll.payrollRunId, runId))
        .returning({
          payrollMonth: payroll.payrollMonth,
        })
        .execute();

      await this.payslipService.generatePayslipsForCompany(
        user.companyId,
        result[0].payrollMonth,
      );
    } else {
      // Tell whoever approves next that it's their turn.
      const next = steps.find(
        (step) => step.id !== currentStep.id && step.status === 'pending',
      );
      if (next) {
        await this.emailStepApprovers(
          user.companyId,
          runId,
          next.role,
          payrollRow.payrollDate,
          payrollRow.requestedBy,
        );
      }
    }

    return 'Payroll run approved successfully';
  }

  async checkApprovalStatus(runId: string, companyId: string, user?: User) {
    // 1) Make sure that run exists and grab its workflowId + status
    const [payrollRow] = await this.db
      .select({
        workflowId: payroll.workflowId,
        approvalStatus: payroll.approvalStatus,
        payrollDate: payroll.payrollDate,
        requestedBy: payroll.requestedBy,
      })
      .from(payroll)
      .where(
        and(eq(payroll.payrollRunId, runId), eq(payroll.companyId, companyId)),
      )
      .limit(1)
      .execute();

    if (!payrollRow) {
      throw new NotFoundException(`No payroll found for run ${runId}`);
    }

    // 2) Fetch *all* approval steps for that workflow, ordered by sequence
    const steps = await this.db
      .select({
        id: approvalSteps.id,
        sequence: approvalSteps.sequence,
        role: approvalSteps.role,
        minApprovals: approvalSteps.minApprovals,
        maxApprovals: approvalSteps.maxApprovals,
        createdAt: approvalSteps.createdAt,
        status: approvalSteps.status,
      })
      .from(approvalSteps)
      .where(eq(approvalSteps.workflowId, payrollRow.workflowId))
      .orderBy(approvalSteps.sequence)
      .execute();

    // 3) Can the person asking approve the waiting step, and are they
    // covering for a role nobody can take today?
    const current = steps.find((step) => step.status === 'pending');
    let canApprove = false;
    let coveringFor: string | null = null;
    if (user && current && payrollRow.approvalStatus !== 'approved') {
      const settings =
        await this.payrollSettingsService.getAllPayrollSettings(companyId);
      const decision = await this.mayApproveStep(
        user,
        current.role,
        payrollRow.requestedBy,
        settings.approval_fallback || '[]',
      );
      canApprove = decision.allowed;
      coveringFor = decision.covering ? stepLabel(current.role) : null;
    }

    return {
      payrollDate: payrollRow.payrollDate,
      approvalStatus: payrollRow.approvalStatus,
      approvalSteps: steps,
      canApprove,
      coveringFor,
    };
  }

  // Make As Completed
  async markAsInProgress(runId: string, user: User) {
    // 1) Make sure that run exists
    const [payrollRow] = await this.db
      .select()
      .from(payroll)
      .where(this.ownRun(runId, user.companyId))
      .limit(1)
      .execute();

    if (!payrollRow) {
      throw new NotFoundException(`No payroll found for run ${runId}`);
    }

    // 2) Update the status to "completed"
    await this.db
      .update(payroll)
      .set({ paymentStatus: 'in-progress', approvalStatus: 'completed' })
      .where(eq(payroll.payrollRunId, runId))
      .execute();

    // Audit log
    await this.auditService.logAction({
      userId: user.id,
      action: 'create',
      details: 'Payroll run marked as in-progress',
      entityId: runId,
      entity: 'payroll_run',
      changes: {
        payrollRunId: runId,
        status: 'in-progress',
        updatedBy: user.id,
      },
    });
  }

  // Update Payroll Approval Status
  async updatePayrollPaymentStatus(
    user: User,
    payrollRunId: string,
    paymentStatus: string,
  ) {
    // Checked before anything is marked paid: afterwards the run would be paid
    // with no tax records or payslips, and no way to try again.
    await this.taxService.checkTaxDetails(user.companyId, payrollRunId);

    const result = await this.db
      .update(payroll)
      .set({
        paymentStatus,
        paymentDate: new Date().toISOString().split('T')[0],
      })
      .where(
        and(
          eq(payroll.companyId, user.companyId),
          eq(payroll.payrollRunId, payrollRunId),
          // Only once: a second click would take salary advances off again.
          sql`coalesce(${payroll.paymentStatus}, '') <> 'paid'`,
        ),
      )
      .returning({
        payrollMonth: payroll.payrollMonth,
        salaryAdvance: payroll.salaryAdvance,
        employeeId: payroll.employeeId,
        expenses: payroll.reimbursements,
        workedOutAt: payroll.updatedAt,
      })
      .execute();

    if (!result.length) {
      const [run] = await this.db
        .select({ id: payroll.id })
        .from(payroll)
        .where(
          and(
            eq(payroll.companyId, user.companyId),
            eq(payroll.payrollRunId, payrollRunId),
          ),
        )
        .limit(1)
        .execute();
      if (!run) {
        throw new NotFoundException(`No payroll found for run ${payrollRunId}`);
      }
      throw new BadRequestException(
        'This pay run has already been marked as paid.',
      );
    }

    // What the run took for salary advances is now repaid.
    for (const entry of result) {
      if (Number(entry.salaryAdvance ?? 0) > 0) {
        await this.salaryAdvanceService.repayFromPay(
          user.companyId,
          entry.employeeId,
          entry.salaryAdvance!,
          entry.workedOutAt,
        );
      }
    }

    const expenseIds: string[] = result.flatMap((r) => {
      if (!r.expenses) return [];

      return (r.expenses as any[]).map((e) =>
        typeof e === 'object' && e !== null && 'id' in e ? e.id : e,
      );
    });

    // Finally update expenses
    if (expenseIds.length > 0) {
      await this.db
        .update(expenses)
        .set({ status: 'paid' })
        .where(inArray(expenses.id, expenseIds))
        .execute();
    }

    await this.taxService.onPayrollApproval(
      user.companyId,
      result[0].payrollMonth,
      payrollRunId,
    );

    const getPayslips = await this.db
      .select()
      .from(paySlips)
      .where(
        and(
          eq(paySlips.companyId, user.companyId),
          eq(paySlips.payrollMonth, result[0].payrollMonth),
        ),
      )
      .execute();

    for (const payslip of getPayslips) {
      await this.payrollQueue.add(
        'generatePayslipPdf',
        {
          payslipId: payslip.id,
        },
        { delay: 3000 },
      );

      // await this.payrollQueue.add('PayslipGeneratedNotification', {
      //   employee_id: payslip.employee_id,
      //   title: 'Payslip Ready',
      //   message: `Your payslip for ${result[0].payroll_month} is ready to view.`,
      //   dataMessage: { payslipId: payslip.id },
      // });
    }

    // audit log
    await this.auditService.logAction({
      userId: user.id,
      action: 'update',
      details: 'Payroll run payment status updated',
      entityId: payrollRunId,
      entity: 'payroll_run',
      changes: {
        payrollRunId,
        status: paymentStatus,
        updatedBy: user.id,
      },
    });

    return result;
  }

  async discardPayrollRun(user: User, payrollRunId: string) {
    const companyId = user.companyId;
    if (!payrollRunId)
      throw new BadRequestException('payrollRunId is required');

    return this.db.transaction(async (trx) => {
      // 0) Gather rows (and the shared date/workflow)
      const rows = await trx
        .select({
          id: payroll.id,
          employeeId: payroll.employeeId,
          payrollDate: payroll.payrollDate,
          workflowId: payroll.workflowId,
        })
        .from(payroll)
        .where(
          and(
            eq(payroll.companyId, companyId),
            eq(payroll.payrollRunId, payrollRunId),
          ),
        );

      if (rows.length === 0)
        throw new NotFoundException(
          'No payroll found for this run and company.',
        );

      const empIds = rows.map((r) => r.employeeId);
      const payrollDate = rows[0].payrollDate;
      const workflowId = rows[0].workflowId ?? null;

      // 1) Remove run-scoped extras first
      await trx
        .delete(payrollAllowances)
        .where(
          and(
            eq(payrollAllowances.payrollId, payrollRunId),
            inArray(payrollAllowances.employeeId, empIds),
          ),
        );

      await trx
        .delete(payrollYtd)
        .where(
          and(
            eq(payrollYtd.companyId, companyId),
            eq(payrollYtd.payrollDate, payrollDate),
            inArray(payrollYtd.employeeId, empIds),
          ),
        );

      await trx
        .delete(payrollApprovals)
        .where(eq(payrollApprovals.payrollRunId, payrollRunId));

      // 2) Remove the payroll rows (this frees the FK to approval_workflows)
      await trx
        .delete(payroll)
        .where(
          and(
            eq(payroll.companyId, companyId),
            eq(payroll.payrollRunId, payrollRunId),
          ),
        );

      // 3) Now it’s safe to remove the workflow + steps
      if (workflowId) {
        await trx
          .delete(approvalSteps)
          .where(eq(approvalSteps.workflowId, workflowId));
        await trx
          .delete(approvalWorkflows)
          .where(
            and(
              eq(approvalWorkflows.companyId, companyId),
              eq(approvalWorkflows.entityId, payrollRunId),
            ),
          );
      }

      return {
        payrollRunId,
        deletedEmployees: rows.length,
        payrollDate,
        status: 'discarded',
      };
    });
  }
}
