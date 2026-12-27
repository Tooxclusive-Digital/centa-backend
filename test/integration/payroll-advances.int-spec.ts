import { CacheService } from 'src/common/cache/cache.service';
import { RunController } from 'src/modules/payroll/run/run.controller';
import { SalaryAdvanceService } from 'src/modules/payroll/salary-advance/salary-advance.service';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/**
 * Salary advances paid back from pay: a run takes a part each month, and
 * marking it as paid records that part against the advance it was taken for.
 */
describe('paying a salary advance back from pay', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  let unique: string;
  const notices = jest.fn().mockResolvedValue(undefined);

  beforeAll(async () => {
    h = await startApp();
    unique = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, unique);
    await h.sql(
      `insert into employee_compensations (employee_id, effective_date, gross_salary)
       select e.id, '2026-01-01', 3000000 from employees e
       where e.company_id = $1
         and not exists (select 1 from employee_compensations c where c.employee_id = e.id)`,
      [companyId],
    );
    await h.sql(
      `insert into company_settings (company_id, key, value)
       values ($1, 'payroll.multi_level_approval', 'false'::jsonb),
              ($1, 'payroll.apply_paye', 'false'::jsonb)
       on conflict (company_id, key) do update set value = excluded.value`,
      [companyId],
    );
    await h.get(CacheService).bumpCompanyVersion(companyId);
    // The harness's silent stand-in can't be watched, so this gets its own.
    // Reports have a service of their own; this is the one the route uses.
    const { runService } = h.get(RunController) as unknown as {
      runService: { salaryAdvanceService: object };
    };
    Object.assign(runService.salaryAdvanceService, {
      pusher: { createNotification: notices },
    });
  });
  beforeEach(() => notices.mockClear());
  afterAll(() => h?.stop());

  const idOf = async (name: string) => {
    const [row] = await h.sql<{ id: string }>(
      'select id from employees where email = $1',
      [`${name}@${unique}.example.com`],
    );
    return row.id;
  };

  /** An advance, with the status it's in and what's been repaid. */
  async function advance(
    employeeId: string,
    status: string,
    { amount = 60000, monthly = 20000, paid = 0, daysAgo = 0 } = {},
  ) {
    const [row] = await h.sql<{ id: string }>(
      `insert into salary_advance
         (company_id, employee_id, name, amount, total_paid, tenure_months,
          preferred_monthly_payment, status, created_at)
       values ($1, $2, 'Advance', $3, $4, 3, $5, $6, now() - make_interval(days => $7))
       returning id`,
      [companyId, employeeId, amount, paid, monthly, status, daysAgo],
    );
    return row.id;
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

  async function markPaid(runId: string) {
    for (const [path, body] of [
      [`/api/payroll/${runId}/payment-in-progress`, {}],
      [`/api/payroll/approve-payroll/${runId}`, { status: 'paid' }],
    ] as const) {
      const res = await h.api('PATCH', path, { token, body });
      if (res.status >= 300) throw new Error(JSON.stringify(res.json));
    }
  }

  const takenFrom = async (employeeId: string, date: string) => {
    const [row] = await h.sql<{ taken: number; net: number }>(
      `select salary_advance::float as taken, net_salary::float as net
       from payroll where employee_id = $1 and payroll_date = $2`,
      [employeeId, date],
    );
    return row;
  };

  const stateOf = async (id: string) => {
    const [row] = await h.sql(
      `select a.status, a.payment_status, a.total_paid::float as repaid,
              (select count(*)::int from repayments r where r.loan_id = a.id) as repayments
       from salary_advance a where a.id = $1`,
      [id],
    );
    return row;
  };

  let kemi: string;
  let musa: string;
  let rejected: string;
  let settled: string;
  let live: string;
  let uneven: string;

  it('repays the advance it was taken for, not a rejected or settled one', async () => {
    kemi = await idOf('kemi.adeyemi');
    // Added first, so they're the ones the database tends to return first.
    rejected = await advance(kemi, 'rejected', { daysAgo: 90 });
    settled = await advance(kemi, 'paid', { daysAgo: 60 });
    live = await advance(kemi, 'approved', { daysAgo: 5 });

    musa = await idOf('ada.obi');
    uneven = await advance(musa, 'approved', {
      amount: 50000,
      monthly: 20000,
      daysAgo: 5,
    });

    const september = await run('2026-09-30');
    expect((await takenFrom(kemi, '2026-09-30')).taken).toBe(20000);
    // Nothing is repaid until the money has gone out.
    expect(await stateOf(live)).toMatchObject({ repaid: 0, repayments: 0 });

    await markPaid(september);
    expect(await stateOf(live)).toEqual({
      status: 'approved',
      payment_status: 'open',
      repaid: 20000,
      repayments: 1,
    });
    expect(await stateOf(rejected)).toMatchObject({
      status: 'rejected',
      repaid: 0,
      repayments: 0,
    });
    expect(await stateOf(settled)).toMatchObject({
      status: 'paid',
      repaid: 0,
      repayments: 0,
    });
    expect(notices).toHaveBeenCalledTimes(0);
  });

  it('counts what another run took but isn’t marked as paid for', async () => {
    const october = await run('2026-10-31');
    const november = await run('2026-11-30');
    // Working a run out again doesn't count its own part twice.
    await run('2026-11-30');
    expect((await takenFrom(kemi, '2026-11-30')).taken).toBe(20000);
    // 50,000 in parts of 20,000: the last is what's left.
    expect((await takenFrom(musa, '2026-10-31')).taken).toBe(20000);
    expect((await takenFrom(musa, '2026-11-30')).taken).toBe(10000);
    // All 60,000 has been taken by now, though only 20,000 is marked as paid.
    await run('2026-12-31');
    expect((await takenFrom(kemi, '2026-12-31')).taken).toBe(0);

    await markPaid(october);
    await markPaid(november);
    for (const id of [live, uneven]) {
      expect(await stateOf(id)).toMatchObject({
        status: 'paid',
        payment_status: 'closed',
        repayments: 3,
      });
    }
    expect(await stateOf(live)).toMatchObject({ repaid: 60000 });
    expect(await stateOf(uneven)).toMatchObject({ repaid: 50000 });
  });

  it('takes no more than their pay covers', async () => {
    const chidi = await idOf('chidi.nwosu');
    const big = await advance(chidi, 'approved', {
      amount: 90000000,
      monthly: 90000000,
    });
    const run1 = await run('2027-01-31');
    const { taken, net } = await takenFrom(chidi, '2027-01-31');
    expect(net).toBe(0);
    expect(taken).toBeGreaterThan(0);
    expect(taken).toBeLessThan(90000000);
    await markPaid(run1);
    expect(await stateOf(big)).toMatchObject({
      status: 'approved',
      repaid: taken,
    });
  });

  it('says so when the advance was settled another way in the meantime', async () => {
    const amina = await idOf('funke.ibe');
    const old = await advance(amina, 'approved');
    const february = await run('2027-02-28');
    expect((await takenFrom(amina, '2027-02-28')).taken).toBe(20000);
    await h.sql(`update salary_advance set status = 'paid' where id = $1`, [
      old,
    ]);
    // Asked for after the run was worked out, so the money isn't for this one.
    const next = await advance(amina, 'approved');

    await markPaid(february);
    expect(await stateOf(next)).toMatchObject({ repaid: 0, repayments: 0 });
    expect(notices).toHaveBeenCalledWith(
      companyId,
      expect.stringMatching(/₦20000\.00 was taken from Funke .* no longer owe/),
      'loan',
    );
  });

  it('refuses a repayment by hand that’s more than is left', async () => {
    const service = h.get(SalaryAdvanceService);
    const fatima = await idOf('halima.sule');
    const id = await advance(fatima, 'approved', { paid: 45000 });
    await expect(service.repayAdvance(id, 20000)).rejects.toThrow(
      'Only ₦15000.00 is left to repay.',
    );
    await expect(service.repayAdvance(id, -500)).rejects.toThrow(
      'Enter the amount repaid.',
    );
    await service.repayAdvance(id, 15000);
    expect(await stateOf(id)).toMatchObject({ status: 'paid', repaid: 60000 });
    await expect(service.repayAdvance(id, 1)).rejects.toThrow(
      'This advance isn’t being repaid.',
    );
  });
});
