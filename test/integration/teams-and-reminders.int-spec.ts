import { SubscriptionsService } from 'src/modules/billing/subscriptions.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

describe('editing a team, and who trial reminders go to', () => {
  let h: Harness;
  const bank = {
    BILLING_BANK_NAME: 'Test Bank',
    BILLING_ACCOUNT_NAME: 'Test Account',
    BILLING_ACCOUNT_NUMBER: '0000000000',
  };
  const saved = Object.keys(bank).map((key) => [key, process.env[key]]);

  beforeAll(async () => {
    Object.assign(process.env, bank);
    h = await startApp();
  });
  afterAll(async () => {
    await h?.stop();
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key!];
      else process.env[key!] = value;
    }
  });

  describe('teams', () => {
    let token: string;
    let team: string;
    let ada: string, kemi: string, tunde: string;

    beforeAll(async () => {
      const run = h.unique();
      const hr = await h.registerCompany('hr_manager');
      await addReferenceData(h, hr.companyId);
      token = (await h.signIn(hr.email, hr.password)).token!;
      await importDemoEmployees(h, token, run);
      [ada, kemi, tunde] = await Promise.all(
        ['ada.obi', 'kemi.adeyemi', 'tunde.bakare'].map(
          async (name) =>
            (
              await h.sql<{ id: string }>(
                'select id from employees where email = $1',
                [`${name}@${run}.example.com`],
              )
            )[0].id,
        ),
      );
      const res = await h.api('POST', '/api/employee-groups', {
        token,
        body: {
          name: 'Launch',
          slug: 'launch',
          members: [
            { employeeId: ada, role: 'lead' },
            { employeeId: kemi, role: 'member' },
          ],
        },
      });
      team = res.data.id;
    });

    const save = async (body: unknown) =>
      expect(
        (await h.api('PATCH', `/api/employee-groups/${team}`, { token, body }))
          .status,
      ).toBe(200);
    const members = async () =>
      (
        (await h.api('GET', `/api/employee-groups/${team}`, { token })).data
          .members as { employeeId: string; role: string }[]
      )
        .map((m) => `${m.employeeId}:${m.role}`)
        .sort();

    it('leaves the members alone when they aren’t part of the change', async () => {
      const before = await members();
      await save({ name: 'Launch team' });
      expect(await members()).toEqual(before);
      // A form that doesn't say the list is complete never takes people out.
      await save({ name: 'Launch', members: [] });
      expect(await members()).toEqual(before);
    });

    it('leaves exactly the people on the list', async () => {
      await save({
        members: [
          { employeeId: ada, role: 'lead' },
          { employeeId: tunde, role: 'member' },
        ],
        replaceMembers: true,
      });
      expect(await members()).toEqual(
        [`${ada}:lead`, `${tunde}:member`].sort(),
      );
      await save({ members: [], replaceMembers: true });
      expect(await members()).toEqual([]);
    });
  });

  describe('trial reminders', () => {
    const endsIn = async (companyId: string, days: number) =>
      h.sql(
        `update company_subscriptions set trial_ends_at = now() + $2 * interval '1 day'
         where company_id = $1`,
        [companyId, days],
      );
    const remind = (companyId: string) =>
      h.get(SubscriptionsService).sendRenewalNotice(companyId);
    const verify = (email: string) =>
      h.sql('update users set is_verified = true where email = $1', [email]);
    const REMINDER = /trial ends/;

    it('goes to whoever signed up while there’s no billing email, once', async () => {
      const director = await h.registerCompany('super_admin');
      await verify(director.email);
      await endsIn(director.companyId, 6.5);
      expect(await remind(director.companyId)).toBe(true);
      expect(await remind(director.companyId)).toBe(false);
      const sent = await h.emailsTo(director.email, REMINDER);
      expect(sent).toHaveLength(1);
      expect(String(sent[0].html)).toContain('has no billing email');
      expect(String(sent[0].html)).toContain('Hi Test');
    });

    it('prefers the billing email, then the main contact', async () => {
      const director = await h.registerCompany('super_admin');
      await verify(director.email);
      const contact = `contact-${director.companyId}@example.test`;
      const billing = `billing-${director.companyId}@example.test`;
      await h.sql(
        `update companies set primary_contact_email = $2, primary_contact_name = 'Bola' where id = $1`,
        [director.companyId, contact],
      );
      await endsIn(director.companyId, 6.5);
      expect(await remind(director.companyId)).toBe(true);
      expect(await h.emailsTo(contact, REMINDER)).toHaveLength(1);

      await h.sql('update companies set billing_email = $2 where id = $1', [
        director.companyId,
        billing,
      ]);
      await endsIn(director.companyId, 2.5);
      expect(await remind(director.companyId)).toBe(true);
      const [sent] = await h.emailsTo(billing, REMINDER);
      expect(String(sent.html)).toContain('is the billing email');
      expect(await h.emailsTo(contact, REMINDER)).toHaveLength(1);
    });

    it('sends nothing when nobody has confirmed an address', async () => {
      const director = await h.registerCompany('super_admin');
      await h.sql('update users set is_verified = false where email = $1', [
        director.email,
      ]);
      await endsIn(director.companyId, 6.5);
      expect(await remind(director.companyId)).toBe(false);
    });
  });
});
