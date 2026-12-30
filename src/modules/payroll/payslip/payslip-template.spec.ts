import {
  nairaInWords,
  payslipHtml,
  type PayslipDocument,
} from './payslip-template';

describe('the payslip', () => {
  it.each([
    [0, 'Zero naira'],
    [5, 'Five naira'],
    [1_000, 'One thousand naira'],
    [1_042, 'One thousand and forty-two naira'],
    [
      476_225,
      'Four hundred and seventy-six thousand, two hundred and twenty-five naira',
    ],
    [
      1_250_000.5,
      'One million, two hundred and fifty thousand naira, fifty kobo',
    ],
    [999.999, 'One thousand naira'],
    [2_000_000_019, 'Two billion and nineteen naira'],
  ])('writes %d in words', (amount, words) => {
    expect(nairaInWords(amount)).toBe(words);
  });

  const basic: PayslipDocument = {
    reference: 'ABCD1234',
    period: 'November 2026',
    paidOn: null,
    company: { name: 'A & B <Ltd>', address: null, logoUrl: null, email: null },
    employee: {
      name: 'Kemi Ade',
      details: [{ label: 'Tax ID', value: null }],
      bank: null,
    },
    earnings: [{ label: 'Basic', amount: 100, year: 200 }],
    gross: { label: 'Gross pay', amount: 100, year: 200 },
    bonus: 0,
    deductions: [],
    totalDeductions: { label: 'Total deductions', amount: 0, year: 0 },
    additions: [],
    netPay: 100,
    employerPension: { label: 'Employer pension', amount: 0, year: 0 },
    shares: { tax: 0, pension: 0, other: 0 },
  };
  const body = (p: PayslipDocument) => payslipHtml(p).split('<body>')[1];

  it('leaves out what a company or person doesn’t have', () => {
    const html = body(basic);
    for (const absent of [
      'Tax ID',
      'Paid on',
      'pension',
      'class="bar"',
      'null',
      'undefined',
      'NaN',
    ]) {
      expect(html).not.toContain(absent);
    }
    // Only CentaHR's own logo, with none from the company.
    expect(html.match(/<img/g)).toHaveLength(1);
    expect(html).toContain('alt="CentaHR"');
    expect(html).toContain('₦100.00');
  });

  it('shows names as typed, never as page code', () => {
    expect(body(basic)).toContain('A &amp; B &lt;Ltd&gt;');
    expect(body(basic)).not.toContain('<Ltd>');
  });
});
