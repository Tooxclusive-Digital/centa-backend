import { AwsService } from 'src/common/aws/aws.service';
import { CacheService } from 'src/common/cache/cache.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { loadPayslipDocument } from 'src/modules/payroll/payslip/payslip-document';
import { PdfService } from 'src/common/services/pdf.service';
import { RunController } from 'src/modules/payroll/run/run.controller';
import { TaxService } from 'src/modules/payroll/tax/tax.service';
import { encrypt } from 'src/utils/crypto.util';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/**
 * Marking a pay run as paid. A company chooses whether payroll takes PAYE,
 * pension and NHF, and only needs tax details if it does.
 */
describe('marking a pay run as paid', () => {
  let h: Harness;
  const notices = jest.fn();
  let jobs: jest.SpyInstance;

  beforeAll(async () => {
    h = await startApp();
    // The PDFs aren't made here, only asked for. Reports have a RunService of
    // their own, so this takes the one the route uses.
    const { runService } = h.get(RunController) as unknown as {
      runService: {
        payrollQueue: { add: (...args: unknown[]) => Promise<unknown> };
      };
    };
    jobs = jest.spyOn(runService.payrollQueue, 'add').mockResolvedValue({});
    // The harness's silent stand-in can't be watched, so tax gets its own.
    Object.assign(h.get(TaxService), {
      pusher: { createNotification: notices },
    });
  });
  beforeEach(() => {
    notices.mockClear();
    jobs.mockClear();
  });
  afterAll(() => h?.stop());

  /** A company with paid staff. Kemi has a loan and a union deduction. */
  async function setUp(taxes: boolean) {
    const unique = h.unique();
    const company = await h.registerCompany('hr_manager');
    const companyId = company.companyId;
    await addReferenceData(h, companyId);
    const token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, unique);
    await h.sql(
      `insert into employee_compensations (employee_id, effective_date, gross_salary)
       select e.id, '2026-01-01', 3000000 from employees e
       where e.company_id = $1
         and not exists (select 1 from employee_compensations c where c.employee_id = e.id)`,
      [companyId],
    );
    const [{ id: kemi }] = await h.sql<{ id: string }>(
      'select id from employees where email = $1',
      [`kemi.adeyemi@${unique}.example.com`],
    );
    await h.sql(
      `insert into salary_advance
         (company_id, employee_id, name, amount, tenure_months, preferred_monthly_payment, status)
       values ($1, $2, 'School fees', 60000, 3, 20000, 'approved')`,
      [companyId, kemi],
    );
    await h.sql(
      `with t as (
         insert into deduction_types (name, code) values ('Union dues', $2) returning id
       )
       insert into employee_deductions
         (employee_id, deduction_type_id, rate_type, rate_value, start_date)
       select $1, id, 'fixed', 5000, '2026-01-01' from t`,
      [kemi, `UNION_${unique}`],
    );
    for (const [key, value] of [
      ['payroll.multi_level_approval', false],
      ['payroll.apply_paye', taxes],
      ['payroll.apply_pension', taxes],
      ['payroll.apply_nhf', false],
    ] as const) {
      await h.sql(
        `insert into company_settings (company_id, key, value) values ($1, $2, $3::jsonb)
         on conflict (company_id, key) do update set value = excluded.value`,
        [companyId, key, JSON.stringify(value)],
      );
    }
    await h.get(CacheService).bumpCompanyVersion(companyId);

    const calculate = (date: string) =>
      h.api('POST', `/api/payroll/calculate-payroll-for-company/${date}`, {
        token,
      });
    const res = await calculate('2026-11-30');
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
    const runId = res.json.data.payrollRunId as string;
    await h.api('PATCH', `/api/payroll/${runId}/payment-in-progress`, {
      token,
    });

    return {
      companyId,
      token,
      kemi,
      calculate,
      markPaid: () =>
        h.api('PATCH', `/api/payroll/approve-payroll/${runId}`, {
          token,
          body: { status: 'paid' },
        }),
      /** What the run has left behind. */
      async state() {
        const [row] = await h.sql<Record<string, number>>(
          `select
             (select count(*)::int from payroll where payroll_run_id = $1 and payment_status = 'paid') as paid,
             (select count(*)::int from payroll where payroll_run_id = $1) as people,
             (select coalesce(sum(paye_tax + pension_contribution + nhf_contribution), 0)::float
                from payroll where payroll_run_id = $1) as tax,
             (select total_paid::float from salary_advance where employee_id = $2) as repaid,
             (select count(*)::int from filing_voluntary_deductions where payroll_id = $1) as deductions,
             (select count(*)::int from tax_filings where company_id = $3) as filings`,
          [runId, kemi, companyId],
        );
        return row;
      },
    };
  }

  const payslipJobs = () =>
    jobs.mock.calls
      .filter(([name]) => name === 'generatePayslipPdf')
      .map(([, data]) => (data as { payslipId: string }).payslipId);

  let taxesOff: Awaited<ReturnType<typeof setUp>>;

  it('needs no tax details when the company has taxes switched off', async () => {
    taxesOff = await setUp(false);
    const res = await taxesOff.markPaid();
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));

    const state = await taxesOff.state();
    expect(state).toMatchObject({
      tax: 0,
      paid: state.people,
      repaid: 20000,
      deductions: 1,
      filings: 0,
    });
    expect(payslipJobs()).toHaveLength(state.people);
    // Nothing was filed, so nobody is told it was.
    expect(notices).toHaveBeenCalledTimes(0);
  });

  it('marks a run paid once, and never works a paid one out again', async () => {
    const before = await taxesOff.state();

    const again = await taxesOff.markPaid();
    expect(again.status).toBe(400);
    expect(again.json.error.message).toMatch(/already been marked as paid/);

    const rerun = await taxesOff.calculate('2026-11-30');
    expect(rerun.status).toBe(400);
    expect(rerun.json.error.message).toMatch(
      /Payroll for 30 November 2026 has already been paid/,
    );

    expect(await taxesOff.state()).toEqual(before);
    // Another date is fine.
    expect((await taxesOff.calculate('2026-12-31')).status).toBeLessThan(300);
  });

  it('asks for tax details first when tax was taken, and changes nothing until then', async () => {
    const company = await setUp(true);
    const refused = await company.markPaid();
    expect(refused.status).toBe(400);
    expect(refused.json.error.message).toMatch(/TIN isn’t saved yet/);
    expect(payslipJobs()).toHaveLength(0);
    const before = await company.state();
    expect(before).toMatchObject({
      paid: 0,
      repaid: 0,
      deductions: 0,
      filings: 0,
    });
    expect(before.tax).toBeGreaterThan(0);

    await h.sql(
      `insert into company_tax_details (company_id, tin) values ($1, '12345678-0001')`,
      [company.companyId],
    );
    const res = await company.markPaid();
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
    const after = await company.state();
    // PAYE and pension; NHF is off.
    expect(after).toMatchObject({
      paid: after.people,
      repaid: 20000,
      deductions: 1,
      filings: 2,
    });
    // Each remittance knows the day staff were paid, for its due date.
    const filings = await h
      .get(TaxService)
      .getCompanyTaxFilings(company.companyId);
    const statutory = filings.filter((f) => 'paid_on' in f);
    expect(statutory.map((f) => f.tax_type).sort()).toEqual([
      'PAYE',
      'Pension',
    ]);
    for (const filing of statutory) {
      expect(filing).toMatchObject({
        paid_on: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      });
    }
    // This company's payslips only, though the other's are for the same month.
    const slips = await h.sql<{ company_id: string }>(
      'select distinct company_id from payslips where id = any($1::uuid[])',
      [payslipJobs()],
    );
    expect(slips).toEqual([{ company_id: company.companyId }]);
    expect(payslipJobs()).toHaveLength(after.people);
    expect(notices).toHaveBeenCalledTimes(1);
  });

  it('shows the payslip as paid, and its PDF once made, to someone already looking', async () => {
    const { companyId, token, kemi, markPaid } = await setUp(false);
    const list = async () =>
      (
        await h.api('GET', `/api/payslip/employee-payslip-summary/${kemi}`, {
          token,
        })
      ).json.data as {
        payslip_id: string;
        payroll_date: string;
        payslip_pdf_url: string;
        paymentStatus: string;
      }[];

    const [before] = await list();
    expect(before.payslip_pdf_url).toBe('');
    const none = await h.api(
      'GET',
      `/api/payslip/employee-payslip/${before.payslip_id}/pdf`,
      { token },
    );
    expect(none.status).toBe(404);

    const res = await markPaid();
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
    expect((await list())[0].paymentStatus).toBe('paid');

    const pdf = h.get(PdfService);
    const drawn = jest
      .spyOn(
        pdf as unknown as { htmlToPdf: () => Promise<Buffer> },
        'htmlToPdf',
      )
      .mockResolvedValue(Buffer.from('%PDF'));
    const { awsService } = pdf as unknown as { awsService: AwsService };
    const uploaded = jest
      .spyOn(awsService, 'uploadPrivateFile')
      .mockImplementation((key) => Promise.resolve(key));
    try {
      await pdf.generatePayslipPdf(before.payslip_id);
    } finally {
      drawn.mockRestore();
      uploaded.mockRestore();
    }
    // Stored privately, and opened by a link that runs out.
    const key = `payslips/${companyId}/${before.payslip_id}.pdf`;
    const stored = await h.sql('select pdf_url from payslips where id = $1', [
      before.payslip_id,
    ]);
    expect(stored).toEqual([{ pdf_url: key }]);
    const inList = new URL((await list())[0].payslip_pdf_url);
    expect(inList.pathname).toBe(`/${key}`);
    expect(inList.searchParams.get('X-Amz-Expires')).toBe('3600');

    const open = () =>
      h.api('GET', `/api/payslip/employee-payslip/${before.payslip_id}/pdf`, {
        token,
      });
    const fresh = new URL((await open()).json.data.url);
    expect(fresh.pathname).toBe(`/${key}`);
    expect(fresh.searchParams.get('X-Amz-Expires')).toBe('300');

    // One made before PDFs were private opens the same way.
    await h.sql('update payslips set pdf_url = $2 where id = $1', [
      before.payslip_id,
      'https://dummy-bucket.s3.amazonaws.com/a@b.example.com/payslip/payslip-2026-11.pdf',
    ]);
    await h.get(CacheService).bumpCompanyVersion(companyId);
    const older = new URL((await open()).json.data.url);
    expect(older.searchParams.get('X-Amz-Signature')).toBeTruthy();
  });

  it('lists every payslip, newest month first', async () => {
    const { companyId, token, kemi } = await setUp(false);
    // Five earlier months, copied from November's.
    const months = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10'];
    for (const month of months) {
      await h.sql(
        `with src as (
           select * from payroll where employee_id = $1 and payroll_month = '2026-11'
         ), run as (
           insert into payroll
           select (jsonb_populate_record(null::payroll, to_jsonb(src) || jsonb_build_object(
             'id', gen_random_uuid(), 'payroll_run_id', gen_random_uuid(),
             'payroll_month', $2::text, 'payroll_date', $2::text || '-28'))).*
           from src returning id
         )
         insert into payslips (payroll_id, employee_id, company_id, payroll_month, issued_at)
         select id, $1, $3, $2::text, ($2::text || '-28')::date from run`,
        [kemi, month, companyId],
      );
    }
    await h.get(CacheService).bumpCompanyVersion(companyId);

    const res = await h.api(
      'GET',
      `/api/payslip/employee-payslip-summary/${kemi}`,
      { token },
    );
    expect(
      res.json.data.map((p: { payroll_date: string }) => p.payroll_date),
    ).toEqual(['2026-11', ...[...months].reverse()]);

    // Each payslip's year to date stops at its own month.
    const slips = await h.sql<{ id: string; payroll_month: string }>(
      'select id, payroll_month from payslips where employee_id = $1 order by payroll_month',
      [kemi],
    );
    const load = async (id: string) =>
      (await loadPayslipDocument(h.get(DRIZZLE as never) as db, id)).document;
    const june = await load(slips[0].id);
    expect(june.gross.year).toBe(june.gross.amount);
    const november = await load(slips[5].id);
    expect(november.period).toBe('November 2026');
    expect(november.employee.details).toContainEqual({
      label: 'Started',
      value: expect.stringMatching(/^\d{1,2} \w+ \d{4}$/),
    });
    expect(november.gross.year).toBeCloseTo(november.gross.amount * 6, 2);

    // Every line is named and adds up.
    const sum = (lines: { amount: number }[]) =>
      lines.reduce((total, line) => total + line.amount, 0);
    expect(november.gross.amount).toBeGreaterThan(0);
    expect(sum(november.earnings)).toBeCloseTo(november.gross.amount, 1);
    expect(november.deductions.map((d) => d.label)).toEqual([
      'Union dues',
      'Salary advance',
    ]);
    expect(sum(november.deductions)).toBeCloseTo(
      november.totalDeductions.amount,
      2,
    );
    expect(
      november.gross.amount -
        november.totalDeductions.amount +
        sum(november.additions),
    ).toBeCloseTo(november.netPay, 2);

    // Tax, pension and NHF numbers show only beside what was taken for them.
    await h.sql(
      `insert into employee_financials (employee_id, tin, pension_pin, nhf_number)
       values ($1, $2, $3, $4)
       on conflict (employee_id) do update
         set tin = excluded.tin, pension_pin = excluded.pension_pin, nhf_number = excluded.nhf_number`,
      [kemi, encrypt('1023456789'), encrypt('PEN100'), encrypt('213456')],
    );
    const numbers = async () =>
      (await load(slips[5].id)).employee.details
        .filter((d) => d.value)
        .map((d) => d.label)
        .filter((label) => /Tax|Pension|NHF/.test(label));
    expect(await numbers()).toEqual([]);
    const take = (column: string) =>
      h.sql(
        `update payroll set ${column} = 100 where employee_id = $1 and payroll_month = '2026-11'`,
        [kemi],
      );
    await take('paye_tax');
    expect(await numbers()).toEqual(['Tax ID']);
    await take('pension_contribution');
    await take('nhf_contribution');
    expect(await numbers()).toEqual(['Tax ID', 'Pension PIN', 'NHF number']);
  });
});
