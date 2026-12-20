import * as bcrypt from 'bcryptjs';

import { addDays } from 'src/modules/core/employees/report/people-report.calc';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * The people and culture reports: headcount, joiners and leavers, turnover,
 * length of service, and shoutouts by value and team.
 *
 * In the demo company Zainab runs Finance (Kemi, Bola); Chidi manages Sani
 * and Musa in Logistics; Ifeoma is the HR manager and Funke the recruiter.
 * Everyone starts on 1 January 2020, except Amara, who joined 20 days ago.
 * Tunde resigned 10 days ago (offboarding: "Resigned for a new job",
 * "Better offer") and
 * Musa was let go 40 days ago, with no offboarding on file.
 */
describe('people and culture reports', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let hrToken: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const today = new Date().toISOString().slice(0, 10);

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session.token!;
  }

  const get = (path: string, token = hrToken) => h.api('GET', path, { token });

  /** Current staff, counted straight from the table. */
  async function currentCount(extra = '', params: unknown[] = []) {
    const [{ n }] = await h.sql<{ n: number }>(
      `select count(*)::int as n from employees
        where company_id = $1
          and employment_status in ('active', 'probation', 'on_leave') ${extra}`,
      [companyId, ...params],
    );
    return n;
  }

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    await addReferenceData(h, hr.companyId);
    hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);

    for (const name of [
      'amara.okafor',
      'tunde.bakare',
      'musa.danjuma',
      'sani.yusuf',
      'kemi.adeyemi',
      'bola.ade',
      'funke.ibe',
    ]) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
    }
    for (const name of [
      'sani.yusuf',
      'kemi.adeyemi',
      'bola.ade',
      'funke.ibe',
    ]) {
      tokens[name] = await signInAs(name);
    }

    await h.sql(
      `update employees set employment_start_date = '2020-01-01', employment_end_date = null
        where company_id = $1`,
      [companyId],
    );
    await h.sql(
      'update employees set employment_start_date = $2 where id = $1',
      [ids['amara.okafor'], addDays(today, -20)],
    );
    await h.sql(
      `update employees set employment_status = 'resigned', employment_end_date = $2 where id = $1`,
      [ids['tunde.bakare'], `${addDays(today, -10)}T00:00:00Z`],
    );
    await h.sql(
      `update employees set employment_status = 'terminated', employment_end_date = $2 where id = $1`,
      [ids['musa.danjuma'], `${addDays(today, -40)}T00:00:00Z`],
    );
    // A company's own type, named apart from the shared "Resigned": the
    // seeder skips a shared type whose name is taken anywhere.
    const [type] = await h.sql<{ id: string }>(
      `insert into termination_types (name, company_id) values ('Resigned for a new job', $1) returning id`,
      [companyId],
    );
    const [reason] = await h.sql<{ id: string }>(
      `insert into termination_reasons (name, company_id) values ('Better offer', $1) returning id`,
      [companyId],
    );
    await h.sql(
      `insert into termination_sessions
         (employee_id, company_id, termination_type_id, termination_reason_id, termination_date, status, applied_at)
       values ($1, $2, $3, $4, $5, 'completed', now())`,
      [ids['tunde.bakare'], companyId, type.id, reason.id, addDays(today, -10)],
    );
  });
  afterAll(() => h?.stop());

  it('is for whoever runs the staff list, and nobody else', async () => {
    for (const path of ['headcount', 'movements', 'turnover', 'tenure']) {
      expect(
        (await get(`/api/people-report/${path}`, tokens['kemi.adeyemi']))
          .status,
      ).toBe(403);
      expect(
        (await get(`/api/people-report/${path}`, tokens['funke.ibe'])).status,
      ).toBe(200);
    }
  });

  it('counts headcount now and month by month', async () => {
    const res = await get('/api/people-report/headcount');
    expect(res.status).toBe(200);
    const report = res.data;
    expect(report.total).toBe(await currentCount());
    expect(report.trend).toHaveLength(12);
    const joined = report.trend.reduce(
      (sum: number, m: { joiners: number }) => sum + m.joiners,
      0,
    );
    const left = report.trend.reduce(
      (sum: number, m: { leavers: number }) => sum + m.leavers,
      0,
    );
    expect(joined).toBe(1);
    expect(left).toBe(2);
    expect(report.trend[11].headcount).toBe(report.total);
    expect(report.startOfPeriod).toBe(report.total - joined + left);
    const departments = report.byDepartment.reduce(
      (sum: number, d: { count: number }) => sum + d.count,
      0,
    );
    expect(departments).toBe(report.total);
  });

  it('narrows to a department', async () => {
    const [logistics] = await h.sql<{ department_id: string }>(
      'select department_id from employees where id = $1',
      [ids['sani.yusuf']],
    );
    const res = await get(
      `/api/people-report/headcount?departmentId=${logistics.department_id}`,
    );
    expect(res.status).toBe(200);
    expect(res.data.total).toBe(
      await currentCount('and department_id = $2', [logistics.department_id]),
    );
    expect(res.data.byDepartment).toHaveLength(1);
  });

  it('lists joiners and leavers, with how and why they left', async () => {
    const res = await get(
      `/api/people-report/movements?from=${addDays(today, -60)}&to=${today}`,
    );
    expect(res.status).toBe(200);
    expect(
      res.data.joiners.map((j: { employeeId: string }) => j.employeeId),
    ).toEqual([ids['amara.okafor']]);
    expect(res.data.leavers).toEqual([
      expect.objectContaining({
        employeeId: ids['tunde.bakare'],
        kind: 'voluntary',
        reason: 'Better offer',
      }),
      expect.objectContaining({
        employeeId: ids['musa.danjuma'],
        kind: 'involuntary',
        reason: null,
      }),
    ]);
    expect(res.data.net).toBe(-1);
  });

  it('refuses a backwards or oversized range', async () => {
    expect(
      (
        await get(
          `/api/people-report/movements?from=${today}&to=${addDays(today, -1)}`,
        )
      ).status,
    ).toBe(400);
    expect(
      (await get(`/api/people-report/movements?from=2010-01-01&to=${today}`))
        .status,
    ).toBe(400);
    expect(
      (await get('/api/people-report/movements?from=2025-02-30')).status,
    ).toBe(400);
    expect((await get('/api/people-report/turnover?months=2')).status).toBe(
      400,
    );
  });

  it('works out turnover, voluntary and involuntary', async () => {
    const res = await get('/api/people-report/turnover');
    expect(res.status).toBe(200);
    expect(res.data.leavers).toBe(2);
    expect(res.data.voluntary).toBe(1);
    expect(res.data.involuntary).toBe(1);
    expect(res.data.rate).toBeGreaterThan(0);
    expect(res.data.byReason).toEqual(
      expect.arrayContaining([
        { id: 'Better offer', name: 'Better offer', count: 1 },
        { id: null, name: 'Not recorded', count: 1 },
      ]),
    );
  });

  it('groups length of service', async () => {
    const res = await get('/api/people-report/tenure');
    expect(res.status).toBe(200);
    expect(res.data.total).toBe(await currentCount());
    expect(res.data.buckets[0]).toEqual(
      expect.objectContaining({ key: 'under-6m', count: 1 }),
    );
    expect(res.data.people[0].startDate).toBe('2020-01-01');
    expect(res.data.people.at(-1).employeeId).toBe(ids['amara.okafor']);
  });

  describe('shoutouts', () => {
    beforeAll(async () => {
      const value = await h.api('POST', '/api/feed/values', {
        token: hrToken,
        body: { name: 'Ownership' },
      });
      expect(value.status).toBe(201);
      const valueId = value.data.id;
      const give = (
        from: string,
        to: string,
        extra: Record<string, unknown> = {},
      ) =>
        h.api('POST', '/api/feed/shoutouts', {
          token: tokens[from],
          body: {
            recipientId: ids[to],
            message: 'Thank you for this week.',
            ...extra,
          },
        });
      expect((await give('kemi.adeyemi', 'bola.ade', { valueId })).status).toBe(
        201,
      );
      expect((await give('bola.ade', 'kemi.adeyemi')).status).toBe(201);
      expect(
        (await give('sani.yusuf', 'kemi.adeyemi', { valueId })).status,
      ).toBe(201);
    });

    it('is for whoever runs the feed', async () => {
      expect(
        (await get('/api/feed/reports/shoutouts', tokens['kemi.adeyemi']))
          .status,
      ).toBe(403);
      // The recruiter runs the staff list, not the feed.
      expect(
        (await get('/api/feed/reports/shoutouts', tokens['funke.ibe'])).status,
      ).toBe(403);
    });

    it('breaks shoutouts down by value and by team', async () => {
      const res = await get('/api/feed/reports/shoutouts');
      expect(res.status).toBe(200);
      const report = res.data;
      expect(report.total).toBe(3);
      expect(report.givers).toBe(3);
      expect(report.recipients).toBe(2);
      expect(report.byValue).toEqual([
        { id: expect.any(String), name: 'Ownership', count: 2 },
        { id: null, name: 'No value named', count: 1 },
      ]);
      const finance = report.byDepartment.find(
        (d: { received: number }) => d.received > 0,
      );
      expect(finance).toEqual(
        expect.objectContaining({ received: 3, given: 2 }),
      );
      expect(report.topRecipients[0]).toEqual(
        expect.objectContaining({ employeeId: ids['kemi.adeyemi'], count: 2 }),
      );
      expect(report.byMonth.at(-1).count).toBe(3);
      expect(report.gaveShare).toBeGreaterThan(0);
    });

    it('leaves out shoutouts outside the range', async () => {
      const res = await get(
        `/api/feed/reports/shoutouts?from=2021-01-01&to=2021-12-31`,
      );
      expect(res.status).toBe(200);
      expect(res.data.total).toBe(0);
      expect(res.data.byMonth).toHaveLength(12);
    });
  });
});
