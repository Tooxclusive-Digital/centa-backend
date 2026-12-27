import { CacheService } from 'src/common/cache/cache.service';
import { companyToday } from 'src/utils/company-today';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/** The last day of a month, `months` from this one, as yyyy-mm-dd. */
const monthEnd = (months: number) => {
  const [year, month] = companyToday().split('-').map(Number);
  return new Date(Date.UTC(year, month + months, 0)).toISOString().slice(0, 10);
};

/**
 * Final pay: someone who leaves is in the run for the month they leave in,
 * for the days they worked, and not in the next one.
 */
describe('paying people who leave', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  let unique: string;
  let config: {
    types: { id: string; name: string }[];
    reasons: { id: string }[];
  };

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
    await setting('payroll.multi_level_approval', false);
    await setting('payroll.apply_paye', false);
    await setting('payroll.enable_proration', true);
    await setting('payroll.proration_method', 'calendar_days');
    await h.api('POST', '/api/offboarding-config/seed', { token });
    config = (await h.api('GET', '/api/offboarding-config', { token })).data;
  });
  afterAll(() => h?.stop());

  async function setting(key: string, value: unknown) {
    await h.sql(
      `insert into company_settings (company_id, key, value) values ($1, $2, $3::jsonb)
       on conflict (company_id, key) do update set value = excluded.value`,
      [companyId, key, JSON.stringify(value)],
    );
    await h.get(CacheService).bumpCompanyVersion(companyId);
  }

  const idOf = async (name: string) => {
    const [row] = await h.sql<{ id: string }>(
      'select id from employees where email = $1',
      [`${name}@${unique}.example.com`],
    );
    return row.id;
  };

  /** Offboards someone. One whose last day has passed leaves at once. */
  async function offboard(name: string, lastDay: string) {
    const res = await h.api('POST', '/api/offboarding/begin', {
      token,
      body: {
        employeeId: await idOf(name),
        terminationType: config.types.find((t) => t.name === 'Fired')!.id,
        terminationReason: config.reasons[0].id,
        terminationDate: lastDay,
        checklistItemIds: [],
      },
    });
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
    return res.data.id as string;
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

  /** Someone's pay on a date beside a full month's, or null if not in it. */
  async function payOf(name: string, date: string) {
    const [row] = await h.sql<{
      gross: number;
      month: number;
      net: number;
      leaver: boolean;
    }>(
      `select p.gross_salary::float as gross, p.net_salary::float as net,
              (c.gross_salary / 12.0)::float as month, p.is_leaver as leaver
       from payroll p join employee_compensations c on c.employee_id = p.employee_id
       where p.employee_id = $1 and p.payroll_date = $2`,
      [await idOf(name), date],
    );
    return row ?? null;
  }

  const ready = async (date: string) =>
    (await h.api('GET', `/api/payroll/readiness?date=${date}`, { token })).data
      .ready as number;

  it('pays someone who left on the 20th for 20 days, and only that month', async () => {
    const [november, december] = [
      await ready('2026-11-30'),
      await ready('2026-12-31'),
    ];
    await offboard('funke.ibe', '2026-11-20');
    await offboard('chidi.nwosu', '2026-10-31');
    // Added as former staff: nobody knows when they left.
    await h.sql(
      `update employees set employment_status = 'inactive' where id = $1`,
      [await idOf('emeka.udo')],
    );

    const runId = await run('2026-11-30');
    const funke = (await payOf('funke.ibe', '2026-11-30'))!;
    expect(funke.leaver).toBe(true);
    expect(funke.gross).toBeCloseTo((funke.month * 20) / 30, 1);
    expect(await payOf('chidi.nwosu', '2026-11-30')).toBeNull();
    expect(await payOf('emeka.udo', '2026-11-30')).toBeNull();
    const kemi = (await payOf('kemi.adeyemi', '2026-11-30'))!;
    expect(kemi.leaver).toBe(false);
    expect(kemi.gross).toBeCloseTo(kemi.month, 1);

    // What HR sees: her on her own under Leavers, and the right number to pay.
    const summary = (
      await h.api('GET', `/api/payroll/${runId}/summary`, { token })
    ).data as { name: string; isLeaver: boolean }[];
    expect(summary.filter((p) => p.isLeaver).map((p) => p.name)).toEqual([
      'Funke Ibe',
    ]);
    expect(await ready('2026-11-30')).toBe(november - 2);
    expect(summary).toHaveLength(november - 2);

    await run('2026-12-31');
    expect(await payOf('funke.ibe', '2026-12-31')).toBeNull();
    expect(await ready('2026-12-31')).toBe(december - 3);
    // October run late: she worked all of it, and Chidi left on its last day.
    await run('2026-10-31');
    const october = (await payOf('funke.ibe', '2026-10-31'))!;
    expect(october.leaver).toBe(false);
    expect(october.gross).toBeCloseTo(october.month, 1);
    const chidi = (await payOf('chidi.nwosu', '2026-10-31'))!;
    expect(chidi.leaver).toBe(true);
    expect(chidi.gross).toBeCloseTo(chidi.month, 1);
  });

  it('pays their approved claims with it', async () => {
    const before = (await payOf('funke.ibe', '2026-11-30'))!;
    await h.sql(
      `insert into expenses
         (company_id, employee_id, date, submitted_at, category, purpose, amount, status)
       select company_id, id, '2026-11-12', '2026-11-12', 'Travel', 'Last trip', 7500, 'pending'
       from employees where id = $1`,
      [await idOf('funke.ibe')],
    );
    await run('2026-11-30');
    expect((await payOf('funke.ibe', '2026-11-30'))!.net).toBe(
      before.net + 7500,
    );
  });

  it('gives a full month where the company doesn’t prorate', async () => {
    await setting('payroll.enable_proration', false);
    await run('2026-11-30');
    const funke = (await payOf('funke.ibe', '2026-11-30'))!;
    expect(funke.leaver).toBe(true);
    expect(funke.gross).toBeCloseTo(funke.month, 1);
    await setting('payroll.enable_proration', true);
  });

  it('counts weekdays where the company does, and part of fixed allowances', async () => {
    await setting('payroll.proration_method', 'working_days');
    // More than she earns in 15 days, which would stop the run if paid whole.
    const { month } = (await payOf('funke.ibe', '2026-11-30'))!;
    await setting('payroll.allowance_others', [
      { type: 'Fuel', fixedAmount: Math.round(month * 0.8) },
    ]);
    // Only she is paid enough of a month for the fixed amount to matter.
    await h.sql(
      `update employee_compensations set gross_salary = gross_salary + 12000000
       where employee_id in (select id from employees where company_id = $1)
         and employee_id <> $2`,
      [companyId, await idOf('funke.ibe')],
    );
    await run('2026-11-30');
    const funke = (await payOf('funke.ibe', '2026-11-30'))!;
    expect(funke.gross).toBeCloseTo((funke.month * 15) / 21, 1);
    const [fuel] = await h.sql<{ amount: number }>(
      `select allowance_amount::float as amount from payroll_allowances a
       join payroll p on p.payroll_run_id = a.payroll_run_id and p.employee_id = a.employee_id
       where p.employee_id = $1 and p.payroll_date = '2026-11-30'`,
      [await idOf('funke.ibe')],
    );
    expect(fuel.amount).toBeCloseTo((Math.round(month * 0.8) * 15) / 21, 1);
    await setting('payroll.allowance_others', []);
    await setting('payroll.proration_method', 'calendar_days');
  });

  it('gives a new starter part of fixed allowances too', async () => {
    const kemi = await idOf('kemi.adeyemi');
    const { month } = (await payOf('kemi.adeyemi', '2026-11-30'))!;
    const [{ start }] = await h.sql<{ start: string }>(
      'select employment_start_date as start from employees where id = $1',
      [kemi],
    );
    const starts = (date: string) =>
      h.sql('update employees set employment_start_date = $1 where id = $2', [
        date,
        kemi,
      ]);
    // More than she earns in 15 days, which would stop the run if paid whole.
    await h.sql(
      `update employee_compensations set gross_salary = $1 where employee_id in
         (select id from employees where company_id = $2)`,
      [Math.round(month * 12), companyId],
    );
    await setting('payroll.allowance_others', [
      { type: 'Fuel', fixedAmount: Math.round(month * 0.6) },
    ]);
    await starts('2026-11-16');
    await run('2026-11-30');
    const pay = (await payOf('kemi.adeyemi', '2026-11-30'))!;
    expect(pay.gross).toBeCloseTo((pay.month * 15) / 30, 1);
    const [fuel] = await h.sql<{ amount: number }>(
      `select allowance_amount::float as amount from payroll_allowances a
       join payroll p on p.payroll_run_id = a.payroll_run_id and p.employee_id = a.employee_id
       where p.employee_id = $1 and p.payroll_date = '2026-11-30'`,
      [kemi],
    );
    expect(fuel.amount).toBeCloseTo((Math.round(month * 0.6) * 15) / 30, 1);
    await setting('payroll.allowance_others', []);
    await starts(start);
  });

  it('takes someone out of a run when they turn out to have left before it', async () => {
    const [{ id }] = await h.sql<{ id: string }>(
      'select id from termination_sessions where employee_id = $1',
      [await idOf('funke.ibe')],
    );
    const moved = await h.api('PATCH', `/api/offboarding/${id}`, {
      token,
      body: { terminationDate: '2026-10-15' },
    });
    if (moved.status >= 300) throw new Error(JSON.stringify(moved.json));
    await run('2026-11-30');
    expect(await payOf('funke.ibe', '2026-11-30')).toBeNull();
  });

  it('knows the last day of someone still working their notice', async () => {
    const month = monthEnd(2).slice(0, 7);
    await offboard('ada.obi', `${month}-15`);
    await run(monthEnd(1));
    const before = (await payOf('ada.obi', monthEnd(1)))!;
    expect(before.leaver).toBe(false);
    expect(before.gross).toBeCloseTo(before.month, 1);

    await run(monthEnd(2));
    const last = (await payOf('ada.obi', monthEnd(2)))!;
    expect(last.leaver).toBe(true);
    const days = Number(monthEnd(2).slice(8));
    expect(last.gross).toBeCloseTo((last.month * 15) / days, 1);

    await run(monthEnd(3));
    expect(await payOf('ada.obi', monthEnd(3))).toBeNull();
  });

  it('pays someone marked as left by hand up to that day', async () => {
    const id = await idOf('halima.sule');
    const [row] = await h.sql<Record<string, string>>(
      `select e.employee_number, e.first_name, e.last_name, e.email, e.department_id, e.job_role_id, e.company_location as location_id, e.pay_group_id,
              e.employment_start_date, u.company_role_id
       from employees e join users u on u.id = e.user_id where e.id = $1`,
      [id],
    );
    const res = await h.api('PATCH', `/api/employees/${id}`, {
      token,
      body: {
        employeeNumber: row.employee_number,
        firstName: row.first_name,
        lastName: row.last_name,
        email: row.email,
        departmentId: row.department_id,
        jobRoleId: row.job_role_id,
        locationId: row.location_id,
        payGroupId: row.pay_group_id,
        companyRoleId: row.company_role_id,
        employmentStartDate: row.employment_start_date,
        employmentStatus: 'resigned',
        confirmed: true,
      },
    });
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));

    await run(monthEnd(0));
    const halima = (await payOf('halima.sule', monthEnd(0)))!;
    expect(halima.leaver).toBe(true);
    const [worked, days] = [companyToday(), monthEnd(0)].map((d) =>
      Number(d.slice(8)),
    );
    expect(halima.gross).toBeCloseTo((halima.month * worked) / days, 1);
    await run(monthEnd(1));
    expect(await payOf('halima.sule', monthEnd(1))).toBeNull();
  });
});
