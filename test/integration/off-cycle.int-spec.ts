import { CacheService } from 'src/common/cache/cache.service';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/** Payments outside the pay run follow the company's own tax switches. */
describe('off-cycle payments and the tax switches', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  let kemi: string;

  beforeAll(async () => {
    h = await startApp();
    const unique = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, unique);
    [{ id: kemi }] = await h.sql<{ id: string }>(
      'select id from employees where email = $1',
      [`kemi.adeyemi@${unique}.example.com`],
    );
    await h.sql(
      'update employee_compensations set apply_nhf = true where employee_id = $1',
      [kemi],
    );
  });
  afterAll(() => h?.stop());

  /** What's taken from a ₦1,000,000 payment with these switched on. */
  async function pay(
    date: string,
    on: { paye?: boolean; pension?: boolean; nhf?: boolean },
    taxable = true,
  ) {
    for (const [key, value] of [
      ['payroll.apply_paye', !!on.paye],
      ['payroll.apply_pension', !!on.pension],
      ['payroll.apply_nhf', !!on.nhf],
    ] as const) {
      await h.sql(
        `insert into company_settings (company_id, key, value) values ($1, $2, $3::jsonb)
         on conflict (company_id, key) do update set value = excluded.value`,
        [companyId, key, JSON.stringify(value)],
      );
    }
    await h.get(CacheService).bumpCompanyVersion(companyId);
    const added = await h.api('POST', '/api/off-cycle', {
      token,
      body: {
        employeeId: kemi,
        type: 'bonus',
        amount: '1000000',
        payrollDate: date,
        taxable,
      },
    });
    if (added.status >= 300) throw new Error(JSON.stringify(added.json));
    const res = await h.api(
      'POST',
      `/api/off-cycle/run-off-cycle/${added.data[0].payrollRunId}`,
      { token, body: { payrollDate: date } },
    );
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
    const [row] = await h.sql<Record<string, number>>(
      `select paye_tax::float as paye, pension_contribution::float as pension,
              employer_pension_contribution::float as employer,
              nhf_contribution::float as nhf, net_salary::float as net
       from payroll where employee_id = $1 and payroll_date = $2`,
      [kemi, date],
    );
    return row;
  }

  it('takes nothing when they’re all off', async () => {
    expect(await pay('2026-11-10', {})).toEqual({
      paye: 0,
      pension: 0,
      employer: 0,
      nhf: 0,
      net: 1000000,
    });
  });

  it('takes only what’s switched on', async () => {
    expect(await pay('2026-11-11', { pension: true })).toEqual({
      paye: 0,
      pension: 80000,
      employer: 100000,
      nhf: 0,
      net: 920000,
    });
    expect(await pay('2026-11-12', { nhf: true })).toMatchObject({
      paye: 0,
      pension: 0,
      nhf: 25000,
      net: 975000,
    });
    const paye = await pay('2026-11-13', { paye: true });
    expect(paye).toMatchObject({ pension: 0, nhf: 0 });
    expect(paye.paye).toBeGreaterThan(0);
  });

  it('takes nothing from a payment that isn’t taxable', async () => {
    expect(
      await pay('2026-11-14', { paye: true, pension: true, nhf: true }, false),
    ).toMatchObject({ paye: 0, pension: 0, nhf: 0, net: 1000000 });
  });
});
