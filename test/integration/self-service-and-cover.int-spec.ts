import * as bcrypt from 'bcryptjs';

import { CacheService } from 'src/common/cache/cache.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Everyone files their own reimbursements, payroll specialists and
 * recruiters included, but only their own, and only change them before
 * they're decided. When a claim's chain has a Finance step and nobody in
 * finance can take it, HR has the authority straight away.
 *
 * In the demo company Sani is an employee, Ifeoma the HR manager, Bola a
 * payroll specialist and Zainab a manager in Finance. Nobody is a finance
 * officer until the last test makes Zainab one.
 */
describe('self-service, and HR covering finance', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session;
  }

  /** Changes made straight in the database skip the app's cache. */
  const forgetCache = () => h.get(CacheService).bumpCompanyVersion(companyId);

  async function claim(as: string, body: Record<string, unknown> = {}) {
    return h.api('POST', '/api/expenses', {
      token: tokens[as],
      body: {
        employeeId: ids[as],
        date: new Date().toISOString().slice(0, 10),
        category: 'Travel',
        purpose: 'Taxi to the client',
        amount: '5000',
        ...body,
      },
    });
  }

  async function inbox(as: string) {
    const res = await h.api('GET', '/api/approvals/inbox', {
      token: tokens[as],
    });
    expect(res.status).toBe(200);
    return res.json.data.items as { id: string; reason: string }[];
  }

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    await addReferenceData(h, companyId);
    const hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);

    for (const name of [
      'sani.yusuf',
      'ifeoma.nnaji',
      'bola.ade',
      'zainab.bello',
      'chidi.nwosu',
    ]) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
      tokens[name] = (await signInAs(name)).token!;
    }

    // Claims go to Finance, one step.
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
    await forgetCache();
  });
  afterAll(() => h?.stop());

  it('gives payroll specialists the employee’s self-service', async () => {
    const session = await signInAs('bola.ade');
    const permissions = session.json.permissions as string[];
    for (const key of [
      'payroll.payslips.read_self',
      'leave.request.create',
      'attendance.clockin',
      'expenses.create',
    ]) {
      expect(permissions).toContain(key);
    }
    const res = await claim('bola.ade');
    expect(res.status).toBeLessThan(300);
  });

  it('lets an employee claim for themselves, not for someone else', async () => {
    expect((await claim('sani.yusuf')).status).toBeLessThan(300);
    const forChidi = await claim('sani.yusuf', {
      employeeId: ids['chidi.nwosu'],
    });
    expect(forChidi.status).toBe(403);
  });

  it('puts a Finance step in HR’s inbox at once when nobody is in finance', async () => {
    const res = await claim('sani.yusuf', { purpose: 'Flight to Abuja' });
    expect(res.status).toBeLessThan(300);
    const claimId = res.json.data.id as string;

    const item = (await inbox('ifeoma.nnaji')).find((i) => i.id === claimId);
    expect(item?.reason).toBe('escalated');

    const approve = await h.api('PATCH', `/api/expenses/${claimId}/approve`, {
      token: tokens['ifeoma.nnaji'],
      body: { action: 'approved', remarks: 'Covering for finance' },
    });
    expect(approve.status).toBeLessThan(300);

    // Decided: Sani can't change it any more.
    const edit = await h.api('PATCH', `/api/expenses/${claimId}`, {
      token: tokens['sani.yusuf'],
      body: { purpose: 'Changed after approval' },
    });
    expect(edit.status).toBe(400);
  });

  it('leaves it with finance when someone is in finance, and keeps claims honest', async () => {
    await h.sql(
      `update users set company_role_id = (
         select id from company_roles where company_id = $1 and name = 'finance_officer'
       ) where email = $2`,
      [companyId, emailOf('zainab.bello')],
    );
    await forgetCache();
    tokens['zainab.bello'] = (await signInAs('zainab.bello')).token!;

    const res = await claim('sani.yusuf', { purpose: 'Hotel in Abuja' });
    expect(res.status).toBeLessThan(300);
    const claimId = res.json.data.id as string;

    expect((await inbox('ifeoma.nnaji')).some((i) => i.id === claimId)).toBe(
      false,
    );
    expect(
      (await inbox('zainab.bello')).find((i) => i.id === claimId)?.reason,
    ).toBe('yours');

    // Sani can change the details while it waits, but not mark it paid.
    const edit = await h.api('PATCH', `/api/expenses/${claimId}`, {
      token: tokens['sani.yusuf'],
      body: { purpose: 'Hotel in Abuja, two nights', status: 'Paid' },
    });
    expect(edit.status).toBeLessThan(300);
    const [row] = await h.sql<{ status: string; purpose: string }>(
      'select status, purpose from expenses where id = $1',
      [claimId],
    );
    expect(row.purpose).toBe('Hotel in Abuja, two nights');
    expect(row.status).not.toBe('Paid');
  });
});
