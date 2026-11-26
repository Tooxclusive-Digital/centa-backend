import { payslipTotals, voluntaryDeductionList } from './payslip-figures';

describe('payslip figures', () => {
  const base = {
    gross: 500_000,
    bonus: 0,
    paye: 62_255,
    pension: 34_000,
    nhf: 6_250,
    salaryAdvance: 0,
    otherDeductions: [] as number[],
    reimbursements: 0,
  };

  it('adds up with only statutory deductions', () => {
    const result = payslipTotals({ ...base, netPay: 397_495 });
    expect(result.totalDeductions).toBe(102_505);
    expect(result.otherPayments).toBe(0);
  });

  it('includes voluntary deductions such as a cooperative', () => {
    const result = payslipTotals({
      ...base,
      otherDeductions: [10_000],
      netPay: 387_495,
    });
    expect(result.totalDeductions).toBe(112_505);
    expect(result.otherPayments).toBe(0);
  });

  it('shows what the other lines miss as other payments', () => {
    const result = payslipTotals({ ...base, bonus: 50_000, netPay: 467_495 });
    expect(result.otherPayments).toBe(20_000);
  });

  it('reads both stored shapes of voluntary deductions', () => {
    expect(
      voluntaryDeductionList([{ typeId: 'a', amount: '10' }]),
    ).toHaveLength(1);
    expect(
      voluntaryDeductionList({
        total: '10',
        breakdown: [{ typeId: 'a', amount: 10 }],
      }),
    ).toHaveLength(1);
    expect(voluntaryDeductionList(null)).toEqual([]);
  });
});
