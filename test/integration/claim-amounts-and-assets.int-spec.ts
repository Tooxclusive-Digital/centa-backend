import * as bcrypt from 'bcryptjs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * A waiting claim's approvals follow its amount, and editing one keeps its
 * receipt. Assets are listed along the reporting line, and a decided request
 * or resolved report doesn't stop the next one.
 */
describe('claim amounts, and asking for assets', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};

  // Amara reports to Tunde, who has the manager role. Kemi reports to nobody.
  const MANAGER = 'tunde.bakare';
  const REPORT = 'amara.okafor';
  const STAFF = 'kemi.adeyemi';
  const FINANCE = 'zainab.bello';
  const RECEIPT = 'https://files.example.com/receipt.jpg?v=1';
  const emailOf = (name: string) => `${name}@${run}.example.com`;

  const as = (who: string, method: string, path: string, body?: unknown) =>
    h.api(method, `/api/${path}`, { token: tokens[who], body });
  const setting = (key: string, value: unknown) =>
    h.sql(
      `insert into company_settings (company_id, key, value) values ($1, $2, $3::jsonb)
       on conflict (company_id, key) do update set value = excluded.value`,
      [companyId, key, JSON.stringify(value)],
    );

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
    // Finance is only asked above 50,000.
    await setting('expense.multi_level_approval', true);
    await setting('expense.approver_chain', [
      { approver: 'manager' },
      { approver: 'finance_officer', over: 50000 },
    ]);
    await as('hr', 'PATCH', `employees/assign-manager/${ids[REPORT]}`, {
      managerId: ids[MANAGER],
    });
    const password = await bcrypt.hash('Password123!', 6);
    for (const [who, name, role] of [
      ['staff', STAFF, 'employee'],
      ['report', REPORT, 'employee'],
      ['manager', MANAGER, 'manager'],
      ['finance', FINANCE, 'finance_officer'],
    ]) {
      await h.sql(
        `update users set password = $1, company_role_id =
           (select id from company_roles where company_id = $2 and name = $3)
         where email = $4`,
        [password, companyId, role, emailOf(name)],
      );
      tokens[who] = (await h.signIn(emailOf(name), 'Password123!')).token!;
    }
  });
  afterAll(() => h?.stop());

  const claim = async (amount: string) => {
    const res = await as('report', 'POST', 'expenses', {
      employeeId: ids[REPORT],
      date: '2026-11-02',
      category: 'Travel',
      purpose: 'Taxi to the client',
      amount,
    });
    expect(res.status).toBe(201);
    return (res.data as { id: string }).id;
  };
  const steps = async (id: string) =>
    (
      await h.sql<{ role: string; status: string }>(
        `select s.role, s.status from approval_steps s
         join approval_workflows w on w.id = s.workflow_id
         where w.entity_id = $1 order by s.sequence`,
        [id],
      )
    ).map((step) => `${step.role}:${step.status}`);
  const saved = async (id: string) =>
    (
      await h.sql(
        `select amount::numeric::int as amount, status, receipt_url
         from expenses where id = $1`,
        [id],
      )
    )[0];
  const approve = (who: string, id: string) =>
    as(who, 'PATCH', `expenses/${id}/approve`, { action: 'approved' });

  it('asks the approver a bigger amount needs', async () => {
    const id = await claim('1000');
    expect(await steps(id)).toEqual(['manager:pending']);

    const raised = await as('report', 'PATCH', `expenses/${id}`, {
      amount: '500000',
    });
    expect(raised.status).toBe(200);
    expect(await steps(id)).toEqual([
      'manager:pending',
      'finance_officer:pending',
    ]);

    expect((await approve('manager', id)).status).toBe(200);
    expect(await saved(id)).toMatchObject({ status: 'requested' });
    const decided = await as('finance', 'PATCH', `approvals/expense/${id}`, {
      decision: 'approve',
    });
    expect(decided.status).toBe(200);
    expect(await saved(id)).toMatchObject({
      status: 'pending',
      amount: 500000,
    });
  });

  it('starts over when the amount changes after someone approved', async () => {
    const id = await claim('60000');
    expect((await approve('manager', id)).status).toBe(200);
    expect(await steps(id)).toEqual([
      'manager:approved',
      'finance_officer:pending',
    ]);

    // Other details don't need a new yes, nor does the same amount.
    for (const change of [{ purpose: 'Taxi and lunch' }, { amount: '60000' }]) {
      expect(
        (await as('report', 'PATCH', `expenses/${id}`, change)).status,
      ).toBe(200);
      expect((await steps(id))[0]).toBe('manager:approved');
    }

    await as('report', 'PATCH', `expenses/${id}`, { amount: '90000' });
    expect(await steps(id)).toEqual([
      'manager:pending',
      'finance_officer:pending',
    ]);
    const [log] = await h.sql<{ changes: Record<string, unknown> }>(
      `select changes from audit_logs where entity_id = $1 and action = 'update'
       order by timestamp desc limit 1`,
      [id],
    );
    expect(log.changes).toMatchObject({
      previousAmount: '60000.00',
      amount: '90000.00',
      clearedApprovals: [{ step: 'manager' }],
    });

    // A smaller one drops the approver it no longer needs.
    await as('report', 'PATCH', `expenses/${id}`, { amount: '2000' });
    expect(await steps(id)).toEqual(['manager:pending']);
    expect((await approve('manager', id)).status).toBe(200);
    expect(await saved(id)).toMatchObject({ status: 'pending', amount: 2000 });

    // Decided: HR can correct it, and it stays approved.
    const fixed = { amount: '2100' };
    expect((await as('hr', 'PATCH', `expenses/${id}`, fixed)).status).toBe(200);
    expect(await saved(id)).toMatchObject({ status: 'pending', amount: 2100 });
    expect(await steps(id)).toEqual(['manager:approved']);
  });

  it('keeps the receipt when a claim is edited, unless it’s removed', async () => {
    const id = await claim('4000');
    await h.sql('update expenses set receipt_url = $1 where id = $2', [
      RECEIPT,
      id,
    ]);
    const edit = async (body: unknown) => {
      expect((await as('report', 'PATCH', `expenses/${id}`, body)).status).toBe(
        200,
      );
      return (await saved(id)).receipt_url;
    };
    // The app and the website send back the address they loaded.
    expect(await edit({ purpose: 'Bus', receiptUrl: RECEIPT })).toBe(RECEIPT);
    expect(await edit({ purpose: 'Train' })).toBe(RECEIPT);
    expect(await edit({ receiptUrl: 'https://elsewhere.example.com/x' })).toBe(
      RECEIPT,
    );
    expect(await edit({ receiptUrl: '' })).toBe('');
  });

  const addAsset = async (name: string | null, tag: string) => {
    const [{ id }] = await h.sql<{ id: string }>(
      `insert into assets
         (company_id, internal_id, name, category, serial_number, purchase_price, purchase_date, location_id, employee_id)
       select $1, $2, 'Laptop', 'Laptop', $2, 1, '2026-01-05', id, $3
       from company_locations where company_id = $1 limit 1 returning id`,
      [companyId, `${tag}-${run}`, name && ids[name]],
    );
    return id;
  };

  it('lists the assets you or your team have, or all of them for HR', async () => {
    const own = await addAsset(STAFF, 'A');
    const team = await addAsset(REPORT, 'B');
    const spare = await addAsset(null, 'C');
    const list = async (who: string) =>
      ((await as(who, 'GET', 'assets')).data as { id: string }[])
        .map((asset) => asset.id)
        .sort();
    expect(await list('staff')).toEqual([own]);
    expect(await list('manager')).toEqual([team]);
    expect(await list('hr')).toEqual([own, team, spare].sort());

    const open = async (who: string, id: string) =>
      (await as(who, 'GET', `assets/${id}`)).status;
    expect(await open('staff', own)).toBe(200);
    expect(await open('staff', team)).toBe(403);
    expect(await open('staff', spare)).toBe(403);
    expect(await open('manager', team)).toBe(200);
    expect(await open('hr', spare)).toBe(200);
  });

  it('takes another request once the last one is decided', async () => {
    const ask = async (assetType: string) =>
      as('staff', 'POST', 'asset-requests', {
        employeeId: ids[STAFF],
        requestDate: '2026-11-02',
        assetType,
        purpose: 'Work',
        urgency: 'Normal',
      });
    const decide = (status: string) =>
      h.sql(
        'update asset_requests set status = $1 where employee_id = $2 and asset_type = $3',
        [status, ids[STAFF], 'Phone'],
      );
    expect((await ask('Phone')).status).toBe(201);
    await decide('requested');
    expect((await ask('Phone')).status).toBe(400);
    expect((await ask('Monitor')).status).toBe(201);
    for (const status of ['rejected', 'approved']) {
      await decide(status);
      expect((await ask('Phone')).status).toBe(201);
    }
  });

  it('takes another report once the last one is resolved', async () => {
    const assetId = await addAsset(STAFF, 'D');
    const report = async () =>
      (
        await as('staff', 'POST', 'asset-reports', {
          employeeId: ids[STAFF],
          assetId,
          reportType: 'Damaged',
          description: 'Cracked screen',
        })
      ).status;
    expect(await report()).toBe(201);
    expect(await report()).toBe(400);
    await h.sql(
      `update asset_reports set status = 'resolved' where asset_id = $1`,
      [assetId],
    );
    expect(await report()).toBe(201);
  });
});
