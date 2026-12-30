import { NotFoundException } from '@nestjs/common';
import { and, eq, inArray, like, lte } from 'drizzle-orm';
import type { db } from 'src/drizzle/types/drizzle';
import {
  companies,
  companyLocations,
  departments,
  employeeFinancials,
  employees,
  jobRoles,
} from 'src/drizzle/schema';
import { decrypt } from 'src/utils/crypto.util';
import { deductionTypes } from '../schema/deduction.schema';
import { payrollAllowances } from '../schema/payroll-allowances.schema';
import { payroll } from '../schema/payroll-run.schema';
import { paySlips } from '../schema/payslip.schema';
import { payslipTotals, voluntaryDeductionList } from './payslip-figures';
import type { PayLine, PayslipDocument } from './payslip-template';

const round2 = (n: number) => Math.round(n * 100) / 100;

const longDate = (day: string) =>
  new Date(`${day.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** "data-stipend" as "Data stipend". */
const readable = (type: string) => {
  const words = type.replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/** A saved bank or tax number. One that can't be read is left off. */
const revealed = (value: string | null | undefined) => {
  if (!value) return null;
  try {
    return decrypt(value) || null;
  } catch {
    return null;
  }
};

/** Everything a payslip shows. The year to date stops at its own month. */
export async function loadPayslipDocument(db: db, payslipId: string) {
  const [found] = await db
    .select({
      payslip: paySlips,
      pay: payroll,
      person: employees,
      company: companies,
      jobTitle: jobRoles.title,
      department: departments.name,
      money: employeeFinancials,
    })
    .from(paySlips)
    .innerJoin(payroll, eq(paySlips.payrollId, payroll.id))
    .innerJoin(employees, eq(payroll.employeeId, employees.id))
    .innerJoin(companies, eq(payroll.companyId, companies.id))
    .leftJoin(jobRoles, eq(employees.jobRoleId, jobRoles.id))
    .leftJoin(departments, eq(employees.departmentId, departments.id))
    .leftJoin(
      employeeFinancials,
      eq(employeeFinancials.employeeId, employees.id),
    )
    .where(eq(paySlips.id, payslipId))
    .limit(1)
    .execute();
  if (!found) throw new NotFoundException('Payslip not found');
  const { payslip, pay, person, company, money } = found;

  const [year, offices] = await Promise.all([
    db
      .select()
      .from(payroll)
      .where(
        and(
          eq(payroll.employeeId, person.id),
          eq(payroll.companyId, company.id),
          like(payroll.payrollMonth, `${pay.payrollMonth.slice(0, 4)}-%`),
          lte(payroll.payrollMonth, pay.payrollMonth),
        ),
      )
      .execute(),
    db
      .select()
      .from(companyLocations)
      .where(
        and(
          eq(companyLocations.companyId, company.id),
          eq(companyLocations.isPrimary, true),
        ),
      )
      .limit(1)
      .execute(),
  ]);

  const allowances = await db
    .select()
    .from(payrollAllowances)
    .where(
      and(
        eq(payrollAllowances.employeeId, person.id),
        inArray(
          payrollAllowances.payrollId,
          year.map((run) => run.payrollRunId),
        ),
      ),
    )
    .execute();

  type Pay = typeof pay;
  const line = (label: string, of: (run: Pay) => unknown): PayLine => ({
    label,
    amount: round2(Number(of(pay) ?? 0)),
    year: round2(year.reduce((sum, run) => sum + Number(of(run) ?? 0), 0)),
  });
  // Someone who had none all year doesn't need to see the line.
  const used = (item: PayLine) => item.amount !== 0 || !!item.year;

  const allowance = (run: Pay, type: string) =>
    allowances
      .filter(
        (a) => a.payrollId === run.payrollRunId && a.allowance_type === type,
      )
      .reduce((sum, a) => sum + Number(a.allowanceAmount), 0);
  const allowanceTypes = [...new Set(allowances.map((a) => a.allowance_type))];
  /** Gross pay that no named line explains. */
  const unexplained = (run: Pay) => {
    const rest =
      Number(run.grossSalary) -
      Number(run.basic) -
      Number(run.housing) -
      Number(run.transport) -
      allowanceTypes.reduce((sum, type) => sum + allowance(run, type), 0);
    return Math.abs(rest) < 0.05 ? 0 : rest;
  };

  const voluntary = (run: Pay, typeId: string) =>
    voluntaryDeductionList(run.voluntaryDeductions)
      .filter((d) => d.typeId === typeId)
      .reduce((sum, d) => sum + Number(d.amount), 0);
  const typeIds = [
    ...new Set(
      year.flatMap((run) =>
        voluntaryDeductionList(run.voluntaryDeductions).map((d) => d.typeId),
      ),
    ),
  ];
  const known = typeIds.filter(Boolean);
  const types = known.length
    ? await db
        .select({ id: deductionTypes.id, name: deductionTypes.name })
        .from(deductionTypes)
        .where(inArray(deductionTypes.id, known))
        .execute()
    : [];
  const nameOf = new Map(types.map((type) => [type.id, type.name]));

  const voluntaryLines = typeIds.map((id) =>
    line(nameOf.get(id) ?? 'Other deduction', (run) => voluntary(run, id)),
  );
  const paye = line('PAYE tax', (run) => run.payeTax);
  const pension = line('Pension', (run) => run.pensionContribution);
  const nhf = line('NHF', (run) => run.nhfContribution);
  const advance = line('Salary advance', (run) => run.salaryAdvance);
  const deductions = [paye, pension, nhf, ...voluntaryLines, advance].filter(
    used,
  );

  const repaid = (
    Array.isArray(pay.reimbursements) ? pay.reimbursements : []
  ) as { expenseName?: string; amount: string | number }[];
  const reimbursements = repaid.reduce((sum, r) => sum + Number(r.amount), 0);
  const gross = line('Gross pay', (run) => run.grossSalary);
  const netPay = Number(pay.netSalary);
  const { totalDeductions, otherPayments } = payslipTotals({
    gross: gross.amount,
    paye: paye.amount,
    pension: pension.amount,
    nhf: nhf.amount,
    salaryAdvance: advance.amount,
    otherDeductions: voluntaryLines.map((d) => d.amount),
    reimbursements,
    netPay,
  });

  /** Their number with whoever a deduction goes to, if it was taken. */
  const numberFor = (taken: PayLine, saved: string | null | undefined) =>
    taken.amount !== 0 ? revealed(saved) : null;

  const office = offices[0];
  const account = revealed(money?.bankAccountNumber);
  const bankName = revealed(money?.bankName);

  const document: PayslipDocument = {
    reference: payslip.id.slice(0, 8).toUpperCase(),
    period: new Date(`${pay.payrollMonth}-01T00:00:00Z`).toLocaleDateString(
      'en-GB',
      { month: 'long', year: 'numeric', timeZone: 'UTC' },
    ),
    paidOn: pay.paymentDate ? longDate(pay.paymentDate) : null,
    company: {
      name: company.name,
      address: office
        ? [office.street, office.city, office.state]
            .filter(Boolean)
            .join(', ') || null
        : null,
      logoUrl: company.logo_url || null,
      email: company.primaryContactEmail,
    },
    employee: {
      name: `${person.firstName} ${person.lastName}`,
      details: [
        { label: 'Job title', value: found.jobTitle },
        { label: 'Department', value: found.department },
        { label: 'Staff number', value: person.employeeNumber },
        { label: 'Tax ID', value: numberFor(paye, money?.tin) },
        { label: 'Pension PIN', value: numberFor(pension, money?.pensionPin) },
        { label: 'NHF number', value: numberFor(nhf, money?.nhfNumber) },
        {
          label: 'Started',
          value: /^\d{4}-\d{2}-\d{2}/.test(person.employmentStartDate)
            ? longDate(person.employmentStartDate)
            : null,
        },
      ],
      bank:
        account && bankName
          ? { name: bankName, lastFour: account.slice(-4) }
          : null,
    },
    earnings: [
      line('Basic', (run) => run.basic),
      line('Housing', (run) => run.housing),
      line('Transport', (run) => run.transport),
      ...allowanceTypes.map((type) =>
        line(readable(type), (run) => allowance(run, type)),
      ),
      line('Other pay', unexplained),
    ].filter(used),
    gross,
    bonus: Number(pay.bonuses ?? 0),
    deductions,
    totalDeductions: {
      label: 'Total deductions',
      amount: totalDeductions,
      year: round2(deductions.reduce((sum, d) => sum + (d.year ?? 0), 0)),
    },
    additions: [
      ...(otherPayments
        ? [{ label: 'other payments', amount: otherPayments }]
        : []),
      ...repaid.map((r) => ({
        label: `expenses: ${r.expenseName ?? 'other'}`,
        amount: Number(r.amount),
      })),
    ],
    netPay,
    employerPension: line(
      'Employer pension',
      (run) => run.employerPensionContribution,
    ),
    shares: {
      tax: paye.amount,
      pension: pension.amount,
      other: round2(totalDeductions - paye.amount - pension.amount),
    },
  };
  return { payslip, document };
}
