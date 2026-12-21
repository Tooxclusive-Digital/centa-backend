import * as bcrypt from 'bcryptjs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * People keep their own record up to date; HR reaches everyone's, in their own
 * company only. Settings, payroll and teams need the permission they're for.
 */
describe('personal records, settings and payroll by permission', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let otherCompanyId: string;
  let stranger: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};

  const NOBODY = '00000000-0000-4000-8000-000000000000';
  const emailOf = (name: string) => `${name}@${run}.example.com`;

  const signInAs = async (name: string, role: string) => {
    await h.sql(
      `update users set password = $1, company_role_id =
         (select id from company_roles where company_id = $2 and name = $3)
       where email = $4`,
      [await bcrypt.hash('Password123!', 6), companyId, role, emailOf(name)],
    );
    return (await h.signIn(emailOf(name), 'Password123!')).token!;
  };

  const call = (who: string, method: string, path: string, body?: unknown) =>
    h.api(method, `/api/${path}`, { token: tokens[who], body });
  const status = async (
    who: string,
    method: string,
    path: string,
    body?: unknown,
  ) => (await call(who, method, path, body)).status;

  /** The statuses each of these people get, in order. */
  const statuses = async (
    people: string[],
    method: string,
    path: string,
    body?: unknown,
  ) => {
    const got: number[] = [];
    for (const who of people) got.push(await status(who, method, path, body));
    return [method, path, ...got];
  };

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const a = await h.registerCompany('hr_manager');
    const b = await h.registerCompany('hr_manager');
    companyId = a.companyId;
    otherCompanyId = b.companyId;
    await addReferenceData(h, companyId);
    tokens.hr = (await h.signIn(a.email, a.password)).token!;
    tokens.otherHr = (await h.signIn(b.email, b.password)).token!;
    await importDemoEmployees(h, tokens.hr, run);

    const people = await h.sql<{ id: string; email: string }>(
      'select id, email from employees where company_id = $1 order by email',
      [companyId],
    );
    for (const { id, email } of people) ids[email.split('@')[0]] = id;
    const spare = Object.keys(ids).filter(
      (name) => !['tunde.bakare', 'amara.okafor', 'sani.yusuf'].includes(name),
    );
    tokens.employee = await signInAs('sani.yusuf', 'employee');
    tokens.manager = await signInAs('tunde.bakare', 'manager');
    tokens.recruiter = await signInAs(spare[0], 'recruiter');
    tokens.payroll = await signInAs(spare[1], 'payroll_specialist');
    tokens.finance = await signInAs(spare[2], 'finance_officer');
    // Tunde, a manager, has Amara reporting to him.
    await call(
      'hr',
      'PATCH',
      `employees/assign-manager/${ids['amara.okafor']}`,
      {
        managerId: ids['tunde.bakare'],
      },
    );

    const [row] = await h.sql<{ id: string }>(
      `insert into employees
         (company_id, user_id, first_name, last_name, email, employee_number, employment_start_date)
       values ($1, $2, 'Not', 'Ours', $3, $4, '2026-01-05') returning id`,
      [otherCompanyId, b.userId, emailOf('stranger'), `S-${run}`],
    );
    stranger = row.id;
  });
  afterAll(() => h?.stop());

  const LISTS = [
    {
      path: 'dependents',
      all: 'all-dependents',
      table: 'employee_dependents',
      field: 'name',
      body: {
        name: 'Ada',
        relationship: 'Daughter',
        dateOfBirth: '2020-01-01',
      },
    },
    {
      path: 'employee-history',
      all: 'all-history',
      table: 'employee_history',
      field: 'title',
      body: { type: 'employment', title: 'Clerk' },
    },
    {
      path: 'employee-certifications',
      all: 'all-certifications',
      table: 'employee_certifications',
      field: 'name',
      body: { name: 'First aid' },
    },
  ];

  it.each(LISTS)('$path: your own, or HR’s', async (list) => {
    const mine = ids['sani.yusuf'];
    const outsiders = ['manager', 'recruiter', 'payroll', 'otherHr'];
    const refused = [403, 403, 403, 404];
    const { path, body, field, table, all } = list;

    // Someone adds, reads and changes their own.
    const added = await call('employee', 'POST', `${path}/${mine}`, body);
    expect(added.status).toBe(201);
    const id = added.data.id as string;
    const seen = await call('employee', 'GET', `${path}/${mine}/${all}`);
    expect((seen.data as { id: string }[]).map((r) => r.id)).toEqual([id]);
    expect(await status('employee', 'GET', `${path}/${id}`)).toBe(200);
    const change = { ...body, [field]: 'Mine' };
    expect(await status('employee', 'PATCH', `${path}/${id}`, change)).toBe(
      200,
    );

    // Nobody else but HR.
    const tries: [string, string, unknown?][] = [
      ['POST', `${path}/${mine}`, body],
      ['GET', `${path}/${mine}/${all}`],
      ['GET', `${path}/${id}`],
      ['PATCH', `${path}/${id}`, { ...body, [field]: 'Theirs' }],
      ['DELETE', `${path}/${id}`],
    ];
    for (const [method, url, sent] of tries) {
      expect(await statuses(outsiders, method, url, sent)).toEqual([
        method,
        url,
        ...refused,
      ]);
    }
    // Removing one is HR's.
    expect(await status('employee', 'DELETE', `${path}/${id}`)).toBe(403);
    const rows = await h.sql(
      `select ${field} from ${table} where employee_id = $1`,
      [mine],
    );
    expect(rows).toEqual([{ [field]: 'Mine' }]);

    expect(await status('hr', 'GET', `${path}/${mine}/${all}`)).toBe(200);
    const byHr = await status('hr', 'PATCH', `${path}/${id}`, change);
    expect(byHr).toBe(200);
    expect(await status('hr', 'DELETE', `${path}/${id}`)).toBe(200);
    expect(await status('hr', 'GET', `${path}/${id}`)).toBe(404);
  });

  it.each([
    ['employee-profile', { state: 'Lagos' }, 'state'],
    ['employee-finance', { currency: 'USD' }, 'currency'],
  ])('%s: your own, or HR’s', async (path, body, field) => {
    const mine = ids['sani.yusuf'];
    const outsiders = ['manager', 'recruiter', 'payroll', 'otherHr'];
    const refused = [403, 403, 403, 404];

    expect(await status('employee', 'POST', `${path}/${mine}`, body)).toBe(201);
    const url = `${path}/${mine}`;
    const others: [string, unknown?][] = [
      ['POST', { [field]: 'GBP' }],
      ['GET'],
      ['DELETE'],
    ];
    for (const [method, sent] of others) {
      expect(await statuses(outsiders, method, url, sent)).toEqual([
        method,
        url,
        ...refused,
      ]);
    }
    expect(await status('employee', 'DELETE', url)).toBe(403);
    const own = await call('employee', 'GET', url);
    expect(own.data).toMatchObject(body);

    expect((await call('hr', 'GET', url)).data).toMatchObject(body);
    expect(await status('hr', 'POST', url, body)).toBe(201);
    expect(await status('hr', 'DELETE', url)).toBe(200);
  });

  it('lets people see their own pay, and only HR change it', async () => {
    const mine = ids['sani.yusuf'];
    const pay = 'employee-compensation';
    const own = await call('employee', 'GET', `${pay}/${mine}/all`);
    expect(own.status).toBe(200);
    const id = own.data.id as string;
    const before = own.data.grossSalary as number;
    const raise = { grossSalary: before + 1000 };

    for (const [method, url, body] of [
      ['POST', `${pay}/${mine}`, raise],
      ['PATCH', `${pay}/${id}`, raise],
      ['DELETE', `${pay}/${id}`],
    ] as [string, string, unknown?][]) {
      expect(
        await statuses(
          ['employee', 'manager', 'recruiter', 'payroll', 'otherHr'],
          method,
          url,
          body,
        ),
      ).toEqual([method, url, 403, 403, 403, 403, 404]);
    }
    for (const url of [`${pay}/${mine}/all`, `${pay}/${id}`]) {
      expect(
        await statuses(
          ['employee', 'manager', 'recruiter', 'otherHr', 'hr'],
          'GET',
          url,
        ),
      ).toEqual(['GET', url, 200, 403, 403, 404, 200]);
    }
    const salary = async () =>
      (await call('hr', 'GET', `${pay}/${mine}/all`)).data.grossSalary;
    expect(await salary()).toBe(before);
    expect(await status('hr', 'PATCH', `${pay}/${id}`, raise)).toBe(200);
    expect(await salary()).toBe(before + 1000);
    expect(await status('hr', 'POST', `${pay}/${mine}`, raise)).toBe(201);
  });

  it('keeps company settings for the people who run them', async () => {
    const everyoneElse = ['employee', 'manager', 'recruiter', 'payroll'];
    const s = 'company-settings';
    const security: [string, string, unknown?][] = [
      ['GET', `${s}/default-manager`],
      ['PATCH', `${s}/default-manager`, { value: ids['sani.yusuf'] }],
      ['GET', `${s}/two-factor-auth`],
      ['PATCH', `${s}/two-factor-auth`, { value: false }],
      ['GET', `${s}/birthday-announcements`],
      ['PATCH', `${s}/birthday-announcements`, { enabled: true }],
    ];
    for (const [method, url, body] of security) {
      expect(await statuses(everyoneElse, method, url, body)).toEqual([
        method,
        url,
        403,
        403,
        403,
        403,
      ]);
    }
    expect((await call('hr', 'GET', `${s}/two-factor-auth`)).data).toEqual({
      twoFactorAuth: true,
    });

    // Each route saves its own setting, whatever key is sent with it.
    const sneaky = { key: 'payroll.approver', value: ids['tunde.bakare'] };
    expect(await status('hr', 'PATCH', `${s}/default-manager`, sneaky)).toBe(
      200,
    );
    const saved = await h.sql<{ key: string; value: unknown }>(
      `select key, value from company_settings
        where company_id = $1 and key in ('payroll.approver', 'default_manager_id')`,
      [companyId],
    );
    expect(saved.filter((row) => row.value === ids['tunde.bakare'])).toEqual([
      { key: 'default_manager_id', value: ids['tunde.bakare'] },
    ]);

    // Setting payroll up ticks its checklist, so payroll may too.
    const tick = { module: 'payroll', task: 'tax_details', status: 'done' };
    for (const [method, url, body] of [
      ['GET', `${s}/onboarding`],
      ['GET', `${s}/onboarding-progress/payroll`],
      ['POST', `${s}/onboarding-progress`, tick],
    ] as [string, string, unknown?][]) {
      const ok = method === 'POST' ? 201 : 200;
      expect(
        await statuses(
          ['employee', 'manager', 'payroll', 'hr'],
          method,
          url,
          body,
        ),
      ).toEqual([method, url, 403, 403, ok, ok]);
    }

    for (const [method, url, body] of [
      ['GET', 'asset-settings'],
      [
        'PATCH',
        'asset-settings/update-asset-setting',
        { key: 'multi_level_approval', value: true },
      ],
    ] as [string, string, unknown?][]) {
      expect(
        await statuses([...everyoneElse, 'hr'], method, url, body),
      ).toEqual([method, url, 403, 403, 403, 403, 200]);
    }
  });

  it('keeps payroll overrides and reports for payroll and finance', async () => {
    const people = ['employee', 'manager', 'recruiter', 'finance'];
    const reports = [
      'off-cycle-report?fromDate=2026-01-01&toDate=2026-12-31',
      'off-cycle-report/vs-regular',
      `off-cycle-report/employee/${ids['sani.yusuf']}`,
      'off-cycle-report/type-breakdown',
      `off-cycle-report/employee/${ids['sani.yusuf']}/type-breakdown`,
      'off-cycle-report/dashboard',
      'off-cycle-report/off-payroll-summary',
      'payroll-overrides',
    ];
    for (const url of reports) {
      expect(await statuses([...people, 'payroll', 'hr'], 'GET', url)).toEqual([
        'GET',
        url,
        403,
        403,
        403,
        200,
        200,
        200,
      ]);
    }
    expect(
      await statuses(
        ['employee', 'manager'],
        'GET',
        'payroll-report/gen-company-variance',
      ),
    ).toEqual(['GET', 'payroll-report/gen-company-variance', 403, 403]);

    const override = {
      employeeId: ids['sani.yusuf'],
      payrollDate: '2026-02-28',
      forceInclude: true,
    };
    expect(
      await statuses(people, 'POST', 'payroll-overrides', override),
    ).toEqual(['POST', 'payroll-overrides', 403, 403, 403, 403]);
    const made = await call('payroll', 'POST', 'payroll-overrides', override);
    expect(made.status).toBe(201);
    const list = await h.sql<{ id: string }>(
      'select id from payroll_overrides where company_id = $1',
      [companyId],
    );
    expect(list).toHaveLength(1);
    const url = `payroll-overrides/${list[0].id}`;
    expect(await statuses([...people, 'otherHr'], 'PATCH', url, {})).toEqual([
      'PATCH',
      url,
      403,
      403,
      403,
      403,
      404,
    ]);
    expect(await status('payroll', 'PATCH', url, { notes: 'New' })).toBe(200);
    // Nor for someone at another company.
    expect(
      await status('hr', 'POST', 'payroll-overrides', {
        ...override,
        employeeId: stranger,
      }),
    ).toBe(404);
  });

  it('keeps teams with HR, and lets managers pick one', async () => {
    const team = { name: `Rollout ${run}` };
    const people = ['employee', 'manager', 'payroll'];
    expect(await statuses(people, 'POST', 'employee-groups', team)).toEqual([
      'POST',
      'employee-groups',
      403,
      403,
      403,
    ]);
    const members = [{ employeeId: ids['sani.yusuf'], role: 'lead' }];
    const made = await call('hr', 'POST', 'employee-groups', {
      ...team,
      members,
    });
    expect(made.status).toBe(201);
    const id = made.data.id as string;
    const url = `employee-groups/${id}`;

    expect(
      await statuses(['employee', 'manager', 'hr'], 'GET', 'employee-groups'),
    ).toEqual(['GET', 'employee-groups', 403, 200, 200]);
    for (const [method, path, body] of [
      ['GET', url],
      ['PATCH', url, { name: 'Theirs' }],
      ['POST', `${url}/members`, { members }],
      ['DELETE', `${url}/members`, { members }],
      ['DELETE', url],
    ] as [string, string, unknown?][]) {
      const got = await statuses([...people, 'otherHr'], method, path, body);
      expect(got).toEqual([method, path, 403, 403, 403, 400]);
    }
    const detail = await call('hr', 'GET', url);
    expect(detail.data.members).toHaveLength(1);

    // Someone from another company can't be put on a team.
    const outsider = [{ employeeId: stranger }];
    expect(await status('hr', 'PATCH', url, { members: outsider })).toBe(400);
    expect(
      await status('hr', 'POST', 'employee-groups', {
        name: `Outside ${run}`,
        members: outsider,
      }),
    ).toBe(400);
    const more = [{ employeeId: ids['amara.okafor'] }];
    const count = async () =>
      (await call('hr', 'GET', url)).data.members.length as number;
    expect(
      await status('hr', 'POST', `${url}/members`, { members: more }),
    ).toBe(201);
    expect(await count()).toBe(2);
    expect(
      await status('hr', 'DELETE', `${url}/members`, { members: more }),
    ).toBe(200);
    expect(await count()).toBe(1);
    expect(await status('hr', 'PATCH', url, { name: `Renamed ${run}` })).toBe(
      200,
    );
    expect(await status('hr', 'DELETE', url)).toBe(200);
  });

  it('shows shifts for yourself, your reports, or everyone as HR', async () => {
    const [shift] = await h.sql<{ id: string }>(
      `insert into shifts (company_id, name, start_time, end_time, working_days)
       values ($1, 'Morning', '08:00', '16:00', '["mon","tue"]') returning id`,
      [companyId],
    );
    for (const name of ['sani.yusuf', 'amara.okafor', 'tunde.bakare']) {
      await h.sql(
        `insert into employee_shifts (company_id, employee_id, shift_id, shift_date)
         values ($1, $2, $3, '2026-03-02')`,
        [companyId, ids[name], shift.id],
      );
    }
    const on = async (who: string) => {
      const res = await call(who, 'GET', `employee-shifts/shift/${shift.id}`);
      expect([who, res.status]).toEqual([who, 200]);
      return (res.data as { employeeId: string }[])
        .map((row) => row.employeeId)
        .sort();
    };
    expect(await on('employee')).toEqual([ids['sani.yusuf']]);
    expect(await on('manager')).toEqual(
      [ids['tunde.bakare'], ids['amara.okafor']].sort(),
    );
    expect(await on('hr')).toHaveLength(3);
    expect(await on('otherHr')).toEqual([]);

    const theirs = `employee-shifts/employee/${ids['sani.yusuf']}`;
    expect(
      await statuses(['employee', 'manager', 'hr', 'otherHr'], 'GET', theirs),
    ).toEqual(['GET', theirs, 200, 403, 200, 403]);
  });

  it('shows everyone the org chart, and leave reports by reporting line', async () => {
    for (const url of [
      'org-chart/people',
      'org-chart',
      'org-chart/preview/2',
      `org-chart/children/${ids['tunde.bakare']}`,
      `org-chart/employee/${ids['amara.okafor']}`,
    ]) {
      expect(await statuses(['employee', 'manager', 'hr'], 'GET', url)).toEqual(
        ['GET', url, 200, 200, 200],
      );
    }
    const leave = 'leave-reports/leave-management';
    expect(await statuses(['employee', 'manager', 'hr'], 'GET', leave)).toEqual(
      ['GET', leave, 403, 200, 200],
    );
  });

  it('says so when a record doesn’t exist', async () => {
    for (const path of [
      `dependents/${NOBODY}`,
      `employee-history/${NOBODY}`,
      `employee-certifications/${NOBODY}`,
      `employee-compensation/${NOBODY}`,
      `employee-profile/${NOBODY}`,
      `employee-finance/${NOBODY}`,
    ]) {
      expect([path, await status('hr', 'GET', path)]).toEqual([path, 404]);
    }
  });
});
