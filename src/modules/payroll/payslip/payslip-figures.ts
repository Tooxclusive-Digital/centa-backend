/** One voluntary deduction as the pay run stores it. */
export type StoredDeduction = { typeId: string; amount: string | number };

/**
 * The pay run stores voluntary deductions as a list; older rows may hold
 * `{ total, breakdown }`. Either way, return the list.
 */
export function voluntaryDeductionList(value: unknown): StoredDeduction[] {
  const list = Array.isArray(value)
    ? value
    : value &&
        typeof value === 'object' &&
        Array.isArray((value as any).breakdown)
      ? (value as any).breakdown
      : [];
  return list.filter(
    (item: any) => item && Number.isFinite(Number(item.amount)),
  );
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Totals for a payslip. Gross pay already includes any bonus. Net pay is the
 * amount the pay run saved; anything in it the other lines don't explain, such
 * as non-taxable allowances, is shown as other payments so the sum always adds
 * up.
 */
export function payslipTotals(f: {
  gross: number;
  paye: number;
  pension: number;
  nhf: number;
  salaryAdvance: number;
  otherDeductions: number[];
  reimbursements: number;
  netPay: number;
}) {
  const otherDeductionsTotal = f.otherDeductions.reduce((a, b) => a + b, 0);
  const totalDeductions = round2(
    f.paye + f.pension + f.nhf + otherDeductionsTotal + f.salaryAdvance,
  );
  const counted = f.gross - totalDeductions + f.reimbursements;
  const difference = round2(f.netPay - counted);
  return {
    totalDeductions,
    otherPayments: Math.abs(difference) >= 0.01 ? difference : 0,
  };
}
