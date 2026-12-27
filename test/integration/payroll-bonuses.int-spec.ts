import { CacheService } from 'src/common/cache/cache.service';
import { GenerateReportService } from 'src/modules/payroll/report/generate-report.service';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

type Pay = {
  gross: number;
  net: number;
  bonuses: number;
  deductions: number;
  employerPension: number;
};

/** A bonus is paid once, less tax, whatever day of the month it's dated. */
describe('bonuses in a pay run', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  let kemi: string;
  let ada: string;

  beforeAll(async () => {
    h = await startApp();
    const unique = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, unique);
    const idOf = async (name: string) =>
      (
        await h.sql<{ id: string }>(
          'select id from employees where email = $1',
          [`${name}@${unique}.example.com`],
        )
      )[0].id;
    kemi = await idOf('kemi.adeyemi');
    ada = await idOf('ada.obi');
    await taxes(false);
  });
  afterAll(() => h?.stop());

  async function taxes(on: boolean) {
    for (const key of ['apply_paye', 'apply_pension', 'multi_level_approval']) {
      await h.sql(
        `insert into company_settings (company_id, key, value) values ($1, $2, $3::jsonb)
         on conflict (company_id, key) do update set value = excluded.value`,
        [
          companyId,
          `payroll.${key}`,
          JSON.stringify(on && key !== 'multi_level_approval'),
        ],
      );
    }
    await h.get(CacheService).bumpCompanyVersion(companyId);
  }

  async function bonus(employeeId: string, amount: string, date: string) {
    const res = await h.api('POST', '/api/bonuses', {
      token,
      body: {
        employeeId,
        amount,
        bonusType: 'Performance Bonus',
        effectiveDate: date,
      },
    });
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
  }

  async function run(date: string) {
    const res = await h.api(
      'POST',
      `/api/payroll/calculate-payroll-for-company/${date}`,
      { token },
    );
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
    return res.json.data.payrollRunId as string;
  }

  const payOf = async (employeeId: string, date: string) => {
    const [row] = await h.sql<Pay>(
      `select gross_salary::float as gross, net_salary::float as net,
              bonuses::float as bonuses, total_deductions::float as deductions,
              employer_pension_contribution::float as "employerPension"
       from payroll where employee_id = $1 and payroll_date = $2`,
      [employeeId, date],
    );
    return row;
  };

  it('adds a bonus to take-home pay once', async () => {
    await run('2026-08-31');
    const usual = await payOf(kemi, '2026-08-31');
    expect(usual.bonuses).toBe(0);

    await bonus(kemi, '10000', '2026-09-15');
    await run('2026-09-30');
    const september = await payOf(kemi, '2026-09-30');
    expect(september.bonuses).toBe(10000);
    expect(september.gross).toBeCloseTo(usual.gross + 10000, 2);
    expect(september.net).toBeCloseTo(usual.net + 10000, 2);
  });

  it('counts the first and last day of the month, and no other month', async () => {
    const usual = await payOf(ada, '2026-08-31');
    await bonus(ada, '1000', '2026-10-01');
    await bonus(ada, '200', '2026-10-31');
    await bonus(ada, '30', '2026-11-01');

    // Paid before the month is over, so the last day is after the pay date.
    await run('2026-10-28');
    expect(await payOf(ada, '2026-10-28')).toMatchObject({ bonuses: 1200 });
    expect((await payOf(ada, '2026-10-28')).net).toBeCloseTo(
      usual.net + 1200,
      2,
    );

    await run('2026-11-30');
    expect(await payOf(ada, '2026-11-30')).toMatchObject({ bonuses: 30 });
  });

  describe('with taxes on', () => {
    let runId: string;
    let paid: Pay;

    beforeAll(async () => {
      await taxes(true);
      await bonus(kemi, '100000', '2026-12-31');
      runId = await run('2026-12-31');
      paid = await payOf(kemi, '2026-12-31');
    });

    it('takes the deductions from gross pay, which has the bonus in it', () => {
      expect(paid.bonuses).toBe(100000);
      expect(paid.deductions).toBeGreaterThan(0);
      expect(paid.net).toBeCloseTo(paid.gross - paid.deductions, 2);
    });

    it('makes the payment schedule add up', async () => {
      const reports = h.get(GenerateReportService);
      const saved = jest
        .spyOn(
          reports as unknown as {
            exportAndUploadExcel: (
              rows: Record<string, string>[],
            ) => Promise<string>;
          },
          'exportAndUploadExcel',
        )
        .mockResolvedValue('');
      const amount = (text: string | null) =>
        Number(String(text ?? 0).replace(/[^\d.-]/g, ''));

      for (const format of ['payment_schedule', 'daily_schedule'] as const) {
        await reports.downloadPayslipsToS3(companyId, runId, format);
      }
      expect(saved).toHaveBeenCalledTimes(2);
      for (const [rows] of saved.mock.calls) {
        const row = rows.find((r) => r.employee_name?.startsWith('Kemi'))!;
        expect(amount(row.bonus_allowances_total)).toBe(100000);
        expect(amount(row.gross_pay)).toBeCloseTo(paid.gross - 100000, 0);
        expect(
          amount(row.gross_pay) +
            amount(row.bonus_allowances_total) -
            amount(row.deductions_total),
        ).toBeCloseTo(amount(row.net_pay), 0);
      }
    });

    it('counts the bonus once in what the run and the month cost', async () => {
      const [total] = await h.sql<{ cost: number; gross: number }>(
        `select sum(gross_salary + employer_pension_contribution)::float as cost,
                sum(gross_salary)::float as gross
         from payroll where payroll_run_id = $1`,
        [runId],
      );
      const res = await h.api('GET', '/api/payroll-report/company-payroll', {
        token,
      });
      const { runSummaries, costTrend } = res.json.data as {
        runSummaries: { payrollRunId: string; costPerRun: string }[];
        costTrend: { month: string; monthCost: number }[];
      };
      const summary = runSummaries.find((r) => r.payrollRunId === runId)!;
      expect(Number(summary.costPerRun)).toBeCloseTo(total.cost, 2);
      const month = costTrend.find((m) => m.month === '2026-12')!;
      expect(month.monthCost).toBeCloseTo(total.cost, 2);
    });
  });
});
