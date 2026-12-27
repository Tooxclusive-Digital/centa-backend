import * as bcrypt from 'bcryptjs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Leave: yourself, the people who report to you, or anyone if you're HR.
 * Assets: yourself, or anyone if you're HR.
 */
describe('who a request can be for', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let leaveTypeId: string;
  let asset: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};

  const [LEAD, REPORT, STAFF, COLLEAGUE, MANAGER] = [
    'sani.yusuf',
    'amara.okafor',
    'kemi.adeyemi',
    'ifeoma.nnaji',
    'tunde.bakare',
  ];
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
    // Only Amara reports to Sani, and nobody to Tunde, who has the manager role.
    await h.sql(
      'update employees set manager_id = null where company_id = $1',
      [companyId],
    );
    await as('hr', 'PATCH', `employees/assign-manager/${ids[REPORT]}`, {
      managerId: ids[LEAD],
    });
    tokens.lead = await signInAs(LEAD, 'employee');
    tokens.staff = await signInAs(STAFF, 'employee');
    tokens.manager = await signInAs(MANAGER, 'manager');

    // An owner who isn't one of the staff.
    const owner = `owner@${run}.example.com`;
    await h.sql(
      `insert into users (first_name, last_name, email, password, company_id, company_role_id)
       select 'Ngozi', 'Owner', $1, $2, $3, id from company_roles
       where company_id = $3 and name = 'super_admin'`,
      [owner, await bcrypt.hash('Password123!', 6), companyId],
    );
    tokens.owner = (await h.signIn(owner, 'Password123!')).token!;

    [{ id: leaveTypeId }] = await h.sql<{ id: string }>(
      `with t as (
         insert into leave_types (company_id, name) values ($1, 'Sick leave') returning id
       ), p as (
         insert into leave_policies
           (company_id, leave_type_id, gender_eligibility, only_confirmed_employees, is_splittable, eligibility_rules)
         select $1, id, 'any', false, true, '{}' from t
       ), b as (
         insert into leave_balances
           (company_id, employee_id, leave_type_id, year, entitlement, used, balance)
         select $1, e.id, t.id, $2, 40, 0, 40 from employees e, t where e.company_id = $1
       )
       select id from t`,
      [companyId, new Date().getFullYear()],
    );
    [{ id: asset }] = await h.sql<{ id: string }>(
      `insert into assets
         (company_id, internal_id, name, category, serial_number, purchase_price, purchase_date, location_id)
       select $1, $2, 'Laptop', 'Laptop', $2, 1, '2026-01-05', id
       from company_locations where company_id = $1 limit 1 returning id`,
      [companyId, `L-${run}`],
    );
  });
  afterAll(() => h?.stop());

  // A different Tuesday each time, so no request overlaps another.
  let week = 6;
  const nextTuesday = () => {
    const day = new Date();
    day.setDate(day.getDate() + ((9 - day.getDay()) % 7) + 7 * week++);
    return day.toISOString().slice(0, 10);
  };
  const leaveFor = (name: string) => {
    const day = nextTuesday();
    return {
      employeeId: ids[name],
      leaveTypeId,
      startDate: day,
      endDate: day,
      reason: 'Fever',
    };
  };
  const assetFor = (name: string, assetType: string) => ({
    employeeId: ids[name],
    requestDate: '2026-11-02',
    assetType,
    purpose: 'Work',
    urgency: 'Normal',
  });

  it('takes leave for yourself, your team, or anyone as HR', async () => {
    const cases: [string, string, number][] = [
      ['staff', STAFF, 201],
      ['staff', COLLEAGUE, 403],
      ['lead', LEAD, 201],
      ['lead', REPORT, 201],
      ['lead', COLLEAGUE, 403],
      // The manager role alone doesn't make them your team.
      ['manager', MANAGER, 201],
      ['manager', COLLEAGUE, 403],
      ['hr', COLLEAGUE, 201],
      ['owner', COLLEAGUE, 201],
    ];
    const got: [string, string, number][] = [];
    for (const [who, name] of cases) {
      const res = await as(who, 'POST', 'leave-request', leaveFor(name));
      got.push([who, name, res.status]);
    }
    expect(got).toEqual(cases);

    const refused = await as('staff', 'POST', 'leave-request', leaveFor(LEAD));
    expect(JSON.stringify(refused.json)).toContain(
      'You can only request leave for yourself and people who report to you.',
    );
  });

  it('lists only the people someone can add leave for', async () => {
    const names = async (who: string) => {
      const res = await as(who, 'GET', 'employees/all/summary?scope=team');
      return (res.data as { id: string }[]).map((e) => e.id).sort();
    };
    expect(await names('lead')).toEqual([ids[LEAD], ids[REPORT]].sort());
    expect(await names('manager')).toEqual([ids[MANAGER]]);
    expect((await names('hr')).length).toBe(Object.keys(ids).length);
    expect((await names('owner')).length).toBe(Object.keys(ids).length);
  });

  it('takes asset requests for yourself, or anyone as HR', async () => {
    const cases: [string, string, number][] = [
      ['staff', STAFF, 201],
      ['staff', COLLEAGUE, 403],
      ['lead', REPORT, 403],
      ['manager', COLLEAGUE, 403],
      ['manager', MANAGER, 201],
      ['hr', COLLEAGUE, 201],
      ['owner', REPORT, 201],
    ];
    const got: [string, string, number][] = [];
    for (const [who, name] of cases) {
      const body = assetFor(name, 'Monitor');
      const res = await as(who, 'POST', 'asset-requests', body);
      got.push([who, name, res.status]);
    }
    expect(got).toEqual(cases);
  });

  it('changes your own asset request until it’s decided, and never whose it is', async () => {
    const [{ id }] = await h.sql<{ id: string }>(
      `insert into asset_requests
         (company_id, employee_id, request_date, asset_type, purpose, urgency, status)
       values ($1, $2, '2026-11-02', 'Chair', 'Work', 'Normal', 'requested') returning id`,
      [companyId, ids[STAFF]],
    );
    const change = async (who: string, body: unknown) =>
      (await as(who, 'PATCH', `asset-requests/${id}`, body)).status;
    const saved = async () =>
      (
        await h.sql(
          'select employee_id, purpose, notes from asset_requests where id = $1',
          [id],
        )
      )[0];

    expect(await change('lead', { purpose: 'Mine' })).toBe(403);
    expect(await change('manager', { purpose: 'Mine' })).toBe(403);
    const moved = { purpose: 'Back pain', employeeId: ids[COLLEAGUE] };
    expect(await change('staff', moved)).toBe(200);
    expect(await saved()).toEqual({
      employee_id: ids[STAFF],
      purpose: 'Back pain',
      notes: null,
    });

    await h.sql(`update asset_requests set status = 'approved' where id = $1`, [
      id,
    ]);
    expect(await change('staff', { purpose: 'Two of them' })).toBe(400);
    expect(await change('hr', { notes: 'Ordered' })).toBe(200);
    expect(await saved()).toEqual({
      employee_id: ids[STAFF],
      purpose: 'Back pain',
      notes: 'Ordered',
    });
  });

  it('takes a report about an asset from yourself, or anyone as HR', async () => {
    const report = async (who: string, name: string) =>
      (
        await as(who, 'POST', 'asset-reports', {
          employeeId: ids[name],
          assetId: asset,
          reportType: 'Damaged',
          description: 'Cracked screen',
        })
      ).status;
    expect(await report('staff', COLLEAGUE)).toBe(403);
    expect(await report('lead', REPORT)).toBe(403);
    expect(await report('staff', STAFF)).toBe(201);
    await h.sql('delete from asset_reports where asset_id = $1', [asset]);
    expect(await report('hr', COLLEAGUE)).toBe(201);
  });
});
