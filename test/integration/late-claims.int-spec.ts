import { CacheService } from 'src/common/cache/cache.service';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/**
 * Which pay run a claim is paid in. The claims are Kemi's; HR approves them,
 * as nobody is in finance. The tests follow one another, a month at a time.
 */
describe('claims and the pay run they are paid in', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  let kemi: string;
  const claims: Record<string, string> = {};

  /** Sends a claim, as if at `sentAt`. */
  async function send(name: string, amount: string, sentAt: string) {
    const res = await h.api('POST', '/api/expenses', {
      token,
      body: {
        employeeId: kemi,
        date: sentAt.slice(0, 10),
        category: 'Travel',
        purpose: name,
        amount,
      },
    });
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
    claims[name] = res.json.data.id;
    await h.sql('update expenses set submitted_at = $1 where id = $2', [
      sentAt,
      claims[name],
    ]);
  }

  async function approve(name: string) {
    const res = await h.api('PATCH', `/api/expenses/${claims[name]}/approve`, {
      token,
      body: { action: 'approved', remarks: '' },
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

  async function patch(path: string, body = {}) {
    const res = await h.api('PATCH', path, { token, body });
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));
  }
  const complete = (id: string) =>
    patch(`/api/payroll/${id}/payment-in-progress`);
  const markPaid = (id: string) =>
    patch(`/api/payroll/approve-payroll/${id}`, { status: 'paid' });

  /** The claims in Kemi's pay on a date, by name, and what she's paid. */
  async function payOn(date: string) {
    const [row] = await h.sql<{
      net: number;
      claims: { id: string; amount: string }[];
    }>(
      `select net_salary::float as net, reimbursements as claims
       from payroll where employee_id = $1 and payroll_date = $2`,
      [kemi, date],
    );
    const nameOf = (id: string) =>
      Object.keys(claims).find((name) => claims[name] === id);
    return { net: row.net, claims: row.claims.map((c) => nameOf(c.id)).sort() };
  }

  async function statusOf(name: string) {
    const [row] = await h.sql<{ status: string }>(
      'select status from expenses where id = $1',
      [claims[name]],
    );
    return row.status;
  }

  beforeAll(async () => {
    h = await startApp();
    const unique = h.unique();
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
    // Marking a run paid files its tax under the company's TIN.
    await h.sql(
      `insert into company_tax_details (company_id, tin) values ($1, '12345678-0001')`,
      [companyId],
    );
    [{ id: kemi }] = await h.sql<{ id: string }>(
      'select id from employees where email = $1',
      [`kemi.adeyemi@${unique}.example.com`],
    );
    for (const [key, value] of [
      ['payroll.multi_level_approval', false],
      ['expense.multi_level_approval', true],
      ['expense.approver_chain', ['finance_officer']],
    ] as const) {
      await h.sql(
        `insert into company_settings (company_id, key, value) values ($1, $2, $3::jsonb)
         on conflict (company_id, key) do update set value = excluded.value`,
        [companyId, key, JSON.stringify(value)],
      );
    }
    await h.get(CacheService).bumpCompanyVersion(companyId);
  });
  afterAll(() => h?.stop());

  let november: string;
  let december: string;

  it('pays what was approved in time, including a claim sent on the last day', async () => {
    await send('in time', '1000', '2026-11-10T09:00:00Z');
    await send('last day', '2000', '2026-11-30T18:00:00Z');
    await send('late', '4000', '2026-11-20T09:00:00Z');
    await send('deleted', '8000', '2026-11-12T09:00:00Z');
    await approve('in time');
    await approve('last day');
    await approve('deleted');
    const removed = await h.api('DELETE', `/api/expenses/${claims.deleted}`, {
      token,
    });
    expect(removed.status).toBeLessThan(300);

    november = await run('2026-11-30');
    // "late" is still waiting for approval, and HR deleted the other one.
    expect((await payOn('2026-11-30')).claims).toEqual(['in time', 'last day']);
    await complete(november);
  });

  it('pays a claim approved after its month was run in the next run, once', async () => {
    await approve('late');
    await send('january', '16000', '2027-01-05T09:00:00Z');
    await approve('january');

    december = await run('2026-12-31');
    // November isn't marked paid yet, so its claims still count as unpaid.
    // They mustn't be in December's run as well.
    expect(await statusOf('in time')).toBe('pending');
    const first = await payOn('2026-12-31');
    expect(first.claims).toEqual(['late']);

    // Working the run out again changes nothing.
    await run('2026-12-31');
    expect(await payOn('2026-12-31')).toEqual(first);

    // The two months are the same but for the claims: 4,000 against 3,000.
    const { net } = await payOn('2026-11-30');
    expect(first.net - net).toBeCloseTo(1000, 2);
  });

  it('marks each claim paid with its own run', async () => {
    await complete(december);
    await markPaid(december);
    expect(await statusOf('late')).toBe('paid');
    expect(await statusOf('in time')).toBe('pending');

    await markPaid(november);
    expect(await statusOf('in time')).toBe('paid');
    expect(await statusOf('last day')).toBe('paid');
    expect(await statusOf('deleted')).toBe('pending');
  });

  it('never adds a claim to a run that’s been paid; the next one pays it', async () => {
    await send('after december', '32000', '2026-12-20T09:00:00Z');
    await approve('after december');
    await expect(run('2026-12-31')).rejects.toThrow('already been paid');
    expect((await payOn('2026-12-31')).claims).toEqual(['late']);

    await run('2027-01-31');
    expect((await payOn('2027-01-31')).claims).toEqual([
      'after december',
      'january',
    ]);
  });
});
