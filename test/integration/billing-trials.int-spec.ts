import { CacheService } from 'src/common/cache/cache.service';
import { PayrollPermissions } from 'src/modules/auth/permissions/permission-keys/payroll';
import { PerformancePermissions } from 'src/modules/auth/permissions/permission-keys/performance';
import { BillingPaymentsService } from 'src/modules/billing/payments.service';
import { SubscriptionsService } from 'src/modules/billing/subscriptions.service';

import { startApp, type Harness } from './harness';

/*
 * Trials are always on Pro, with the plan gate on as in production: a new
 * company can try every module, then keeps the plan it pays for.
 */
describe('Trials', () => {
  let h: Harness;
  const saved = process.env.SUBSCRIPTION_GATE;
  const payroll = PayrollPermissions[0];
  const performance = PerformancePermissions[0];

  beforeAll(async () => {
    process.env.SUBSCRIPTION_GATE = 'on';
    h = await startApp();
  });

  afterAll(async () => {
    await h?.stop();
    if (saved === undefined) delete process.env.SUBSCRIPTION_GATE;
    else process.env.SUBSCRIPTION_GATE = saved;
  });

  const permissionsAtSignIn = async (email: string, password: string) =>
    ((await h.signIn(email, password)).json?.permissions ?? []) as string[];

  it('starts a new company on a Pro trial, with every module open', async () => {
    const director = await h.registerCompany('super_admin');
    const subs = h.get(SubscriptionsService);

    expect(await subs.summary(director.companyId)).toMatchObject({
      status: 'trialing',
      planName: 'Pro',
    });
    const [row] = await h.sql<{ key: string }>(
      `select p.key from company_subscriptions s
         join subscription_plans p on p.id = s.plan_id
        where s.company_id = $1`,
      [director.companyId],
    );
    expect(row.key).toBe('pro');

    // What the dashboard's sidebar is built from.
    const keys = await permissionsAtSignIn(director.email, director.password);
    expect(keys).toEqual(expect.arrayContaining([payroll, performance]));
  });

  it('gives an older Starter trial Pro too, until it pays for a plan', async () => {
    const director = await h.registerCompany('super_admin');
    const subs = h.get(SubscriptionsService);
    // A trial that started on Starter, before trials were Pro.
    await h.sql(
      `update company_subscriptions
          set plan_id = (select id from subscription_plans where key = 'starter')
        where company_id = $1`,
      [director.companyId],
    );
    await h.get(CacheService).bumpCompanyVersion(director.companyId);

    expect((await subs.summary(director.companyId)).planName).toBe('Pro');
    expect(
      await permissionsAtSignIn(director.email, director.password),
    ).toEqual(expect.arrayContaining([payroll, performance]));

    // They pay for Starter: Pro stays for the free days they have left.
    await h
      .get(BillingPaymentsService)
      .recordPayment(director.companyId, { planKey: 'starter' });
    expect(await subs.summary(director.companyId)).toMatchObject({
      status: 'active',
      planName: 'Pro',
    });

    // The trial would have ended, and so the extra modules close.
    await h.sql(
      `update company_subscriptions
          set next_change_at = now() - interval '1 minute'
        where company_id = $1`,
      [director.companyId],
    );
    await h.get(CacheService).bumpCompanyVersion(director.companyId);
    expect(await subs.summary(director.companyId)).toMatchObject({
      status: 'active',
      planName: 'Starter',
    });
    const keys = await permissionsAtSignIn(director.email, director.password);
    expect(keys).not.toContain(payroll);
    expect(keys).not.toContain(performance);
  });
});
