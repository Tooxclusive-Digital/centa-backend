import * as bcrypt from 'bcryptjs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Claims: your own and your team's until they're decided, or anyone's if you
 * run claims (HR and payroll). Asset reports: read your own and your team's;
 * HR reads and updates all of them.
 */
describe('whose claims and asset reports someone handles', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};

  // Who reports to whom: Amara to Tunde, Bola to Sani. Nobody to the rest.
  const MANAGER = 'tunde.bakare';
  const REPORT = 'amara.okafor';
  const LEAD = 'sani.yusuf';
  const LEADS = 'bola.ade';
  const STAFF = 'kemi.adeyemi';
  const COLLEAGUE = 'chidi.nwosu';
  const FINANCE = 'zainab.bello';
  const PAYROLL = 'ifeoma.nnaji';
  const emailOf = (name: string) => `${name}@${run}.example.com`;

  const as = (who: string, method: string, path: string, body?: unknown) =>
    h.api(method, `/api/${path}`, { token: tokens[who], body });

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    await addReferenceData(h, companyId);
    tokens.hr = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, tokens.hr, run);
    for (const { id, email } of await h.sql<{ id: string; email: string }>(
      'select id, email from employees where company_id = $1',
      [companyId],
    )) {
      ids[email.split('@')[0]] = id;
    }

    await h.sql(
      'update employees set manager_id = null where company_id = $1',
      [companyId],
    );
    // Claims wait for finance, so they stay undecided until someone decides.
    for (const [key, value] of [
      ['expense.multi_level_approval', true],
      ['expense.approver_chain', ['finance_officer']],
    ] as const) {
      await h.sql(
        `insert into company_settings (company_id, key, value) values ($1, $2, $3::jsonb)
         on conflict (company_id, key) do update set value = excluded.value`,
        [companyId, key, JSON.stringify(value)],
      );
    }
    for (const [name, manager] of [
      [REPORT, MANAGER],
      [LEADS, LEAD],
    ]) {
      await as('hr', 'PATCH', `employees/assign-manager/${ids[name]}`, {
        managerId: ids[manager],
      });
    }

    const password = await bcrypt.hash('Password123!', 6);
    for (const [who, name, role] of [
      ['staff', STAFF, 'employee'],
      ['lead', LEAD, 'employee'],
      ['manager', MANAGER, 'manager'],
      ['finance', FINANCE, 'finance_officer'],
      ['payroll', PAYROLL, 'payroll_specialist'],
    ]) {
      await h.sql(
        `update users set password = $1, company_role_id =
           (select id from company_roles where company_id = $2 and name = $3)
         where email = $4`,
        [password, companyId, role, emailOf(name)],
      );
      tokens[who] = (await h.signIn(emailOf(name), 'Password123!')).token!;
    }
    // An owner who isn't one of the staff.
    const owner = `owner@${run}.example.com`;
    await h.sql(
      `insert into users (first_name, last_name, email, password, company_id, company_role_id)
       select 'Ngozi', 'Owner', $1, $2, $3, id from company_roles
       where company_id = $3 and name = 'super_admin'`,
      [owner, password, companyId],
    );
    tokens.owner = (await h.signIn(owner, 'Password123!')).token!;
  });
  afterAll(() => h?.stop());

  const claimFor = (name: string) => ({
    employeeId: ids[name],
    date: '2026-11-02',
    category: 'Travel',
    purpose: 'Taxi to the client',
    amount: '5000',
  });
  const addClaim = async (name: string, status = 'requested') => {
    const [{ id }] = await h.sql<{ id: string }>(
      `insert into expenses (company_id, employee_id, date, category, purpose, amount, status, submitted_at)
       values ($1, $2, '2026-11-02', 'Travel', 'Taxi', '5000', $3, now()) returning id`,
      [companyId, ids[name], status],
    );
    return id;
  };
  const row = async (id: string) =>
    (
      await h.sql(
        `select employee_id, amount::numeric::int as amount, status,
                deleted_at is not null as deleted from expenses where id = $1`,
        [id],
      )
    )[0];
  type Case = [who: string, whose: string, status: number];
  const check = async (
    cases: Case[],
    send: (who: string, whose: string) => Promise<number>,
  ) => {
    const got: Case[] = [];
    for (const [who, whose] of cases) {
      got.push([who, whose, await send(who, whose)]);
    }
    expect(got).toEqual(cases);
  };

  it('takes a claim for yourself, your team, or anyone as HR or payroll', async () => {
    await check(
      [
        ['staff', STAFF, 201],
        ['staff', COLLEAGUE, 403],
        ['lead', LEAD, 201],
        ['lead', LEADS, 201],
        ['lead', REPORT, 403],
        ['manager', MANAGER, 201],
        ['manager', REPORT, 201],
        ['manager', COLLEAGUE, 403],
        // Finance approves claims, so it doesn't add other people's.
        ['finance', FINANCE, 201],
        ['finance', COLLEAGUE, 403],
        ['payroll', COLLEAGUE, 201],
        ['hr', COLLEAGUE, 201],
        ['owner', COLLEAGUE, 201],
      ],
      async (who, whose) =>
        (await as(who, 'POST', 'expenses', claimFor(whose))).status,
    );
  });

  it('changes the same people’s claims, and only the details', async () => {
    await check(
      [
        ['staff', STAFF, 200],
        ['staff', COLLEAGUE, 403],
        ['lead', LEADS, 200],
        ['lead', COLLEAGUE, 403],
        ['manager', REPORT, 200],
        ['manager', COLLEAGUE, 403],
        ['finance', COLLEAGUE, 403],
        ['payroll', COLLEAGUE, 200],
        ['hr', COLLEAGUE, 200],
      ],
      async (who, whose) => {
        const id = await addClaim(whose);
        const res = await as(who, 'PATCH', `expenses/${id}`, {
          amount: '7000',
        });
        expect((await row(id)).amount).toBe(res.status === 200 ? 7000 : 5000);
        return res.status;
      },
    );

    const id = await addClaim(REPORT);
    const res = await as('manager', 'PATCH', `expenses/${id}`, {
      amount: '6000',
      employeeId: ids[MANAGER],
      status: 'Paid',
    });
    expect(res.status).toBe(200);
    expect(await row(id)).toEqual({
      employee_id: ids[REPORT],
      amount: 6000,
      status: 'requested',
      deleted: false,
    });
  });

  it('leaves a decided claim to HR and payroll', async () => {
    for (const status of ['pending', 'paid']) {
      for (const whose of [MANAGER, REPORT]) {
        const id = await addClaim(whose, status);
        const change = { amount: '90000' };
        const edit = await as('manager', 'PATCH', `expenses/${id}`, change);
        const gone = await as('manager', 'DELETE', `expenses/${id}`);
        expect([edit.status, gone.status]).toEqual([400, 400]);
        expect(await row(id)).toMatchObject({ amount: 5000, deleted: false });
      }
    }
    const id = await addClaim(REPORT, 'pending');
    const fixed = { amount: '4500' };
    expect((await as('hr', 'PATCH', `expenses/${id}`, fixed)).status).toBe(200);
    expect((await as('payroll', 'DELETE', `expenses/${id}`)).status).toBe(200);
  });

  it('deletes your team’s claims, or anyone’s as HR or payroll', async () => {
    await check(
      [
        ['staff', STAFF, 403],
        ['manager', REPORT, 200],
        ['manager', COLLEAGUE, 403],
        ['payroll', COLLEAGUE, 200],
        ['hr', COLLEAGUE, 200],
      ],
      async (who, whose) => {
        const id = await addClaim(whose);
        const { status } = await as(who, 'DELETE', `expenses/${id}`);
        expect((await row(id)).deleted).toBe(status === 200);
        return status;
      },
    );
  });

  it('reports on the claims you can see', async () => {
    await addClaim(COLLEAGUE);
    await addClaim(REPORT);
    const names = async (who: string) => {
      const res = await as(who, 'GET', 'expenses/reimbursement-report');
      expect(res.status).toBe(200);
      const rows = res.data as { employeeId: string }[];
      return new Set(rows.map((claim) => claim.employeeId));
    };
    expect(await names('manager')).toEqual(
      new Set([ids[MANAGER], ids[REPORT]]),
    );
    for (const who of ['payroll', 'hr', 'owner']) {
      expect((await names(who)).has(ids[COLLEAGUE])).toBe(true);
    }
    expect(
      (await as('staff', 'GET', 'expenses/reimbursement-report')).status,
    ).toBe(403);
  });

  it('shows asset reports to who they’re about, their managers and HR', async () => {
    const reports: Record<string, string> = {};
    const assets: Record<string, string> = {};
    for (const name of [STAFF, REPORT, LEADS]) {
      const [{ asset, report }] = await h.sql<{
        asset: string;
        report: string;
      }>(
        `with a as (
           insert into assets
             (company_id, internal_id, name, category, serial_number, purchase_price, purchase_date, location_id, status)
           select $1, $2, 'Laptop', 'Laptop', $2, 1, '2026-01-05', id, 'assigned'
           from company_locations where company_id = $1 limit 1 returning id
         )
         insert into asset_reports (company_id, employee_id, asset_id, report_type, description, status)
         select $1, $3, id, 'Damaged', 'Cracked screen', 'open' from a
         returning id as report, asset_id as asset`,
        [companyId, `${name.slice(0, 2)}-${run}`, ids[name]],
      );
      reports[name] = report;
      assets[name] = asset;
    }

    const list = async (who: string) => {
      const res = await as(who, 'GET', 'asset-reports');
      return (res.data as { id: string }[]).map((r) => r.id).sort();
    };
    expect(await list('staff')).toEqual([reports[STAFF]]);
    expect(await list('lead')).toEqual([reports[LEADS]]);
    expect(await list('manager')).toEqual([reports[REPORT]]);
    expect(await list('hr')).toEqual(Object.values(reports).sort());
    expect(await list('owner')).toEqual(Object.values(reports).sort());

    await check(
      [
        ['staff', STAFF, 200],
        ['staff', REPORT, 403],
        ['manager', REPORT, 200],
        ['manager', STAFF, 403],
        ['hr', STAFF, 200],
      ],
      async (who, whose) =>
        (await as(who, 'GET', `asset-reports/${reports[whose]}`)).status,
    );

    const change = { status: 'resolved', assetStatus: 'lost' };
    const statusOf = async (name: string) =>
      (
        await h.sql('select status from assets where id = $1', [assets[name]])
      )[0].status;
    await check(
      [
        ['staff', STAFF, 403],
        ['lead', LEADS, 403],
        ['manager', REPORT, 403],
        ['hr', STAFF, 200],
        ['owner', REPORT, 200],
      ],
      async (who, whose) => {
        const path = `asset-reports/${reports[whose]}`;
        const { status } = await as(who, 'PATCH', path, change);
        expect(await statusOf(whose)).toBe(
          status === 200 ? 'lost' : 'assigned',
        );
        return status;
      },
    );
  });
});
