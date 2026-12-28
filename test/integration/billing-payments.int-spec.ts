import { createHmac } from 'crypto';
import { CacheService } from 'src/common/cache/cache.service';
import { BillingCron } from 'src/modules/billing/billing.cron';
import { BillingPaymentsService } from 'src/modules/billing/payments.service';
import {
  PaystackBillingClient,
  PaystackRefusal,
  type PaystackCharge,
} from 'src/modules/billing/paystack-billing.client';
import { SubscriptionsService } from 'src/modules/billing/subscriptions.service';

import { startApp, type Harness } from './harness';

// CI has no Chromium to make the PDF with; what goes in it is checked.
jest.mock('src/modules/billing/receipt-pdf', () => {
  const actual = jest.requireActual<
    typeof import('src/modules/billing/receipt-pdf')
  >('src/modules/billing/receipt-pdf');
  return {
    ...actual,
    receiptPdf: (receipt: Parameters<typeof actual.receiptHtml>[0]) =>
      Promise.resolve(Buffer.from(actual.receiptHtml(receipt))),
  };
});

/*
 * Paying for a plan. Paystack itself is never called: these stand in for its
 * answers, and send its messages signed the way it signs them.
 */
const KEY = 'sk_test_integration';
const DAY = 24 * 60 * 60 * 1000;

type Company = Awaited<ReturnType<Harness['registerCompany']>> & {
  token: string;
};

describe('Paying for a plan', () => {
  let h: Harness;
  let paystack: PaystackBillingClient;
  const env = { ...process.env };

  beforeAll(async () => {
    Object.assign(process.env, {
      SUBSCRIPTION_GATE: 'on',
      PAYSTACK_BILLING_SECRET_KEY: KEY,
      BILLING_BANK_NAME: 'Example Bank',
      BILLING_ACCOUNT_NAME: 'CentaHR',
      BILLING_ACCOUNT_NUMBER: '0000000000',
    });
    h = await startApp();
    paystack = h.get(PaystackBillingClient);
  });

  afterAll(async () => {
    await h?.stop();
    process.env = env;
  });

  afterEach(() => jest.restoreAllMocks());

  // ---- Stand-ins for Paystack ----

  const charge = (
    reference: string,
    amountNGN: number,
    rest: Partial<PaystackCharge> = {},
  ): PaystackCharge => ({
    reference,
    status: 'success',
    amountKobo: amountNGN * 100,
    currency: 'NGN',
    channel: 'card',
    paidAt: new Date(),
    reason: 'Approved',
    customerId: '77',
    toAccount: null,
    card: {
      token: 'AUTH_secret',
      email: 'payer@example.test',
      brand: 'visa',
      last4: '4081',
      expMonth: '08',
      expYear: '2028',
    },
    ...rest,
  });

  /** Paystack's page opens, and the payment goes through on it. */
  const payOnPage = (rest: Partial<PaystackCharge> = {}) => {
    const asked = new Map<string, number>();
    jest.spyOn(paystack, 'openPayment').mockImplementation((input) => {
      asked.set(input.reference, input.amountNGN);
      return Promise.resolve(`https://paystack.test/${input.reference}`);
    });
    jest
      .spyOn(paystack, 'findPayment')
      .mockImplementation((reference) =>
        Promise.resolve(charge(reference, asked.get(reference) ?? 0, rest)),
      );
    return asked;
  };

  /** A message from Paystack, signed with our key unless told otherwise. */
  const message = (data: Record<string, unknown>, key = KEY) => {
    const body = { event: 'charge.success', data };
    return h.api('POST', '/api/webhooks/paystack/billing', {
      body,
      headers: {
        'x-paystack-signature': createHmac('sha512', key)
          .update(JSON.stringify(body))
          .digest('hex'),
      },
    });
  };

  const transfer = (
    reference: string,
    amountNGN: number,
    accountNumber: string,
  ) =>
    message({
      reference,
      status: 'success',
      amount: amountNGN * 100,
      currency: 'NGN',
      channel: 'dedicated_nuban',
      paid_at: new Date().toISOString(),
      customer: { id: 77, email: 'payer@example.test' },
      authorization: { receiver_bank_account_number: accountNumber },
    });

  // ---- A company and its subscription ----

  const signUp = async (
    role: 'super_admin' | 'hr_manager' = 'super_admin',
  ): Promise<Company> => {
    const company = await h.registerCompany(role);
    const { token } = await h.signIn(company.email, company.password);
    return { ...company, token: token! };
  };

  const setSubscription = async (
    companyId: string,
    columns: Record<string, unknown>,
  ) => {
    const names = Object.keys(columns);
    await h.sql(
      `update company_subscriptions
          set ${names.map((name, i) => `${name} = $${i + 2}`).join(', ')}
        where company_id = $1`,
      [companyId, ...Object.values(columns)],
    );
    await h.get(CacheService).bumpCompanyVersion(companyId);
  };

  const planId = async (key: string) =>
    (
      await h.sql<{ id: string }>(
        'select id from subscription_plans where key = $1',
        [key],
      )
    )[0].id;

  /** On Growth, paid by the month, with this many days left. */
  const onGrowth = async (daysLeft: number) => {
    const company = await signUp();
    const end = new Date(Date.now() + daysLeft * DAY);
    await setSubscription(company.companyId, {
      status: 'active',
      plan_id: await planId('growth'),
      trial_ends_at: new Date(Date.now() - 60 * DAY),
      current_period_start: new Date(end.getTime() - 30 * DAY),
      current_period_end: end,
      period_value_ngn: 35000,
    });
    return company;
  };

  const withCard = async (companyId: string) => {
    const { encrypt } = await import('src/utils/crypto.util');
    await h.sql(
      `insert into billing_accounts
         (company_id, card_token, card_email, card_brand, card_last4, auto_pay)
       values ($1, $2, 'payer@example.test', 'visa', '4081', true)`,
      [companyId, encrypt('AUTH_secret')],
    );
  };

  const billing = async (company: Company) =>
    (await h.api('GET', '/api/billing', { token: company.token })).data;

  const history = async (company: Company) =>
    (await h.api('GET', '/api/billing/payments', { token: company.token }))
      .data as Record<string, any>[];

  const checkout = (company: Company, body: Record<string, unknown>) =>
    h.api('POST', '/api/billing/checkout', { token: company.token, body });

  const confirm = (company: Company, reference: string) =>
    h.api('POST', `/api/billing/payments/${reference}/confirm`, {
      token: company.token,
    });

  // ---- By card ----

  it('takes a card during the trial, and keeps the free days', async () => {
    const company = await signUp();
    const asked = payOnPage();

    const opened = await checkout(company, {
      planKey: 'growth',
      billingCycle: 'monthly',
      method: 'card',
      autoPay: true,
      receiptEmail: 'Accounts@example.test',
    });
    expect(opened.status).toBe(200);
    const { reference, payUrl } = opened.data;
    expect(payUrl).toBe(`https://paystack.test/${reference}`);
    expect(asked.get(reference)).toBe(35000);
    // Nothing changes until it's paid.
    expect((await billing(company)).status).toBe('trialing');

    const paid = await confirm(company, reference);
    expect(paid.data).toMatchObject({
      status: 'paid',
      amountNGN: 35000,
      paidWith: 'Visa ending 4081',
    });
    expect(paid.data.receiptNumber).toMatch(/^CHR-\d{4}-\d+$/);

    const after = await billing(company);
    expect(after).toMatchObject({
      status: 'active',
      planName: 'Pro',
      paidPlan: { key: 'growth' },
      autoPay: true,
      card: { label: 'Visa ending 4081', expYear: '2028' },
      nextPayment: { planName: 'Growth', amountNGN: 35000 },
      change: null,
      canPay: true,
    });
    expect(after.freeUntil).toBe(after.trialEndsAt);
    expect(after.currentPeriodStart).toBe(after.trialEndsAt);

    // The card's token stays with us, and is stored encrypted.
    expect(JSON.stringify([after, paid.data])).not.toContain('AUTH_');
    const [{ card_token }] = await h.sql<{ card_token: string }>(
      'select card_token from billing_accounts where company_id = $1',
      [company.companyId],
    );
    expect(card_token).not.toContain('AUTH_');

    const [receipt] = await h.emailsTo('accounts@example.test', /receipt/);
    expect(receipt.html).toContain('₦35,000');
  });

  it('counts a payment once, however often it’s reported', async () => {
    const company = await signUp();
    payOnPage();
    const { reference } = (
      await checkout(company, {
        planKey: 'growth',
        billingCycle: 'annual',
        method: 'card',
      })
    ).data;
    const sent = {
      reference,
      status: 'success',
      amount: 350000 * 100,
      currency: 'NGN',
      channel: 'card',
      authorization: {},
    };
    // The browser comes back while Paystack's message arrives, twice.
    await Promise.all([
      confirm(company, reference),
      message(sent),
      message(sent),
    ]);
    await confirm(company, reference);

    expect(await history(company)).toHaveLength(1);
    const after = await billing(company);
    const months =
      (new Date(after.currentPeriodEnd).getTime() -
        new Date(after.currentPeriodStart).getTime()) /
      DAY;
    expect(Math.round(months)).toBe(365);
    expect(after.creditNGN).toBe(0);
  });

  it('turns away messages that Paystack didn’t sign', async () => {
    const company = await signUp();
    payOnPage();
    const { reference } = (
      await checkout(company, {
        planKey: 'growth',
        billingCycle: 'monthly',
        method: 'card',
      })
    ).data;
    const sent = {
      reference,
      status: 'success',
      amount: 3500000,
      currency: 'NGN',
      channel: 'card',
    };
    expect((await message(sent, 'sk_test_someone_else')).status).toBe(401);
    expect(
      (
        await h.api('POST', '/api/webhooks/paystack/billing', {
          body: { event: 'charge.success', data: sent },
        })
      ).status,
    ).toBe(401);
    expect((await billing(company)).status).toBe('trialing');
    // Signed, but not one of ours: accepted, and nothing happens.
    expect((await message({ ...sent, reference: 'other-app' })).status).toBe(
      200,
    );
  });

  it('moves up at once, for the days left', async () => {
    const company = await onGrowth(15);
    const asked = payOnPage();
    const { options } = (
      await h.api('GET', '/api/billing/options', { token: company.token })
    ).data;
    const pro = options.find(
      (o: Record<string, unknown>) =>
        o.planKey === 'pro' && o.billingCycle === 'monthly',
    );
    // Half a month of Pro's minimum, less half a month of Growth's.
    expect(pro).toMatchObject({ action: 'pay', toPayNGN: 12500 });

    const { reference } = (
      await checkout(company, {
        planKey: 'pro',
        billingCycle: 'monthly',
        method: 'card',
      })
    ).data;
    expect(asked.get(reference)).toBe(12500);
    await confirm(company, reference);
    expect(await billing(company)).toMatchObject({
      planName: 'Pro',
      nextPayment: { amountNGN: 60000 },
      // They didn't ask us to keep the card.
      card: null,
    });
  });

  it('keeps the money as credit when the plan has moved on', async () => {
    const company = await onGrowth(15);
    payOnPage();
    const buy = async () =>
      (
        await checkout(company, {
          planKey: 'pro',
          billingCycle: 'monthly',
          method: 'card',
        })
      ).data.reference as string;
    // Two tabs, both paid.
    const first = await buy();
    const second = await buy();
    await confirm(company, second);
    await confirm(company, first);

    const after = await billing(company);
    expect(after).toMatchObject({ planName: 'Pro', creditNGN: 12500 });
    expect(after.nextPayment).toMatchObject({
      amountNGN: 60000,
      creditNGN: 12500,
      toPayNGN: 47500,
    });
  });

  it('checks a new card with a small charge that comes off the next bill', async () => {
    const company = await onGrowth(20);
    const asked = payOnPage();
    const { reference } = (
      await h.api('POST', '/api/billing/card', { token: company.token })
    ).data;
    expect(asked.get(reference)).toBe(100);
    await confirm(company, reference);
    expect(await billing(company)).toMatchObject({
      card: { label: 'Visa ending 4081' },
      autoPay: true,
      creditNGN: 100,
      planName: 'Growth',
    });
    const off = await h.api('PATCH', '/api/billing/auto-pay', {
      token: company.token,
      body: { on: false },
    });
    expect(off.status).toBe(200);
    expect((await billing(company)).autoPay).toBe(false);
  });

  // ---- VAT ----

  it('adds VAT to the bill, the charge, the receipt and the email', async () => {
    const vat = jest
      .spyOn(h.get(SubscriptionsService), 'vatPercent')
      .mockReturnValue(7.5);
    const company = await onGrowth(5);
    const asked = payOnPage();
    const page = await billing(company);
    expect(page.vatPercent).toBe(7.5);
    expect(page.nextPayment).toMatchObject({
      amountNGN: 37625,
      toPayNGN: 37625,
    });
    const { options } = (
      await h.api('GET', '/api/billing/options', { token: company.token })
    ).data;
    expect(
      options.find(
        (o: any) => o.planKey === 'starter' && o.billingCycle === 'monthly',
      ),
    ).toMatchObject({ priceNGN: 15000, nextNGN: 16125 });

    await h.sql('update companies set billing_email = $2 where id = $1', [
      company.companyId,
      `vat-${company.companyId}@example.test`,
    ]);
    await h
      .get(SubscriptionsService)
      .sendRenewalNotice(company.companyId, { force: true });
    const [notice] = await h.emailsTo(`vat-${company.companyId}@example.test`);
    expect(notice.html).toContain('₦37,625');
    expect(notice.html).toContain('plus 7.5% VAT');

    const { reference } = (
      await checkout(company, { renew: true, method: 'card' })
    ).data;
    expect(asked.get(reference)).toBe(37625);
    const paid = (await confirm(company, reference)).data;
    expect(paid).toMatchObject({ status: 'paid', amountNGN: 37625 });
    expect(paid.lines[1]).toMatchObject({ label: 'VAT', amount: 2625 });
    const receipt = await h.download(
      `/api/billing/payments/${paid.id}/receipt`,
      company.token,
    );
    expect(receipt.body.toString()).toContain('7.5% of ₦35,000');

    // A price agreed with them stays what it was, with its VAT inside.
    await setSubscription(company.companyId, { amount_ngn: 43000 });
    const { nextPayment } = await billing(company);
    expect(nextPayment.amountNGN).toBe(43000);
    expect(nextPayment.lines.map((l: any) => l.amount)).toEqual([40000, 3000]);
    vat.mockRestore();
  });

  // ---- By transfer ----

  it('gives the company its own account number, and waits for all of it', async () => {
    const company = await signUp();
    const accountNumber = String(Date.now()).slice(-10);
    const create = jest
      .spyOn(paystack, 'createAccountNumber')
      .mockResolvedValue({
        customerId: `cus-${accountNumber}`,
        accountNumber,
        accountName: 'CentaHR / Test',
        bankName: 'Test Bank',
      });
    const order = {
      planKey: 'growth',
      billingCycle: 'monthly',
      method: 'transfer',
    };
    const refused = await checkout(company, order);
    expect(refused.status).toBe(400);
    expect(JSON.stringify(refused.json)).toContain('phone number');

    const { reference } = (
      await checkout(company, { ...order, phone: '0800 000 0000' })
    ).data;
    expect(create).toHaveBeenCalledTimes(1);
    const waiting = async () =>
      (
        await h.api('GET', `/api/billing/transfers/${reference}`, {
          token: company.token,
        })
      ).data;
    expect(await waiting()).toMatchObject({
      status: 'pending',
      toPayNGN: 35000,
      bank: { accountNumber, isTheirOwn: true },
    });

    // Part of it arrives, and Paystack says so twice.
    await transfer(`t1-${accountNumber}`, 20000, accountNumber);
    await transfer(`t1-${accountNumber}`, 20000, accountNumber);
    expect(await waiting()).toMatchObject({
      status: 'pending',
      receivedNGN: 20000,
      toPayNGN: 15000,
    });
    expect((await billing(company)).openTransfer.reference).toBe(reference);

    await transfer(`t2-${accountNumber}`, 16000, accountNumber);
    expect(await waiting()).toMatchObject({
      status: 'paid',
      paidWith: 'Bank transfer',
    });
    // What was over is kept.
    expect(await billing(company)).toMatchObject({
      status: 'active',
      creditNGN: 1000,
      openTransfer: null,
    });
  });

  it('lets them pay by card instead, and still takes the transfer', async () => {
    const order = { planKey: 'growth', billingCycle: 'monthly' };
    let made = Number(String(Date.now()).slice(-9)) + 3_000_000_000;
    jest.spyOn(paystack, 'createAccountNumber').mockImplementation(() => {
      const accountNumber = String(made++);
      return Promise.resolve({
        customerId: `cus-${accountNumber}`,
        accountNumber,
        accountName: 'CentaHR / Test',
        bankName: 'Test Bank',
      });
    });
    payOnPage();
    /** A bill to transfer for, then Paystack's page opened for a card. */
    const switched = async () => {
      const company = await signUp();
      const byTransfer = await checkout(company, {
        ...order,
        method: 'transfer',
        phone: '0800 000 0000',
      });
      const byCard = await checkout(company, { ...order, method: 'card' });
      return {
        company,
        transferred: byTransfer.data.reference as string,
        card: byCard.data.reference as string,
        accountNumber: (await billing(company)).accountNumber.accountNumber,
      };
    };

    // They pay by card: nothing's waiting any more.
    const one = await switched();
    expect((await billing(one.company)).openTransfer).toMatchObject({
      reference: one.transferred,
      kind: 'start',
      planName: 'Growth',
      billingCycle: 'monthly',
    });
    expect((await confirm(one.company, one.card)).data.status).toBe('paid');
    expect(await billing(one.company)).toMatchObject({
      status: 'active',
      openTransfer: null,
    });

    // They leave the card page and send the transfer after all.
    const two = await switched();
    await transfer(`s-${two.accountNumber}`, 35000, two.accountNumber);
    expect(await billing(two.company)).toMatchObject({
      status: 'active',
      openTransfer: null,
      creditNGN: 0,
    });
    // Then the card goes through as well: that money is kept for next time.
    expect((await confirm(two.company, two.card)).data.status).toBe('credited');
    expect((await billing(two.company)).creditNGN).toBe(35000);
  });

  it('gives two companies billed at one address a number each', async () => {
    // Paystack gives one number to each email address.
    const numbers = new Map<string, string>();
    const start = Number(String(Date.now()).slice(-9)) + 1_000_000_000;
    jest
      .spyOn(paystack, 'createAccountNumber')
      .mockImplementation(({ email }) => {
        if (!numbers.has(email)) {
          numbers.set(email, String(start + numbers.size));
        }
        const accountNumber = numbers.get(email)!;
        return Promise.resolve({
          customerId: `cus-${accountNumber}`,
          accountNumber,
          accountName: 'CentaHR / Test',
          bankName: 'Test Bank',
        });
      });
    const given: string[] = [];
    for (let i = 0; i < 2; i++) {
      const company = await signUp();
      const { reference } = (
        await checkout(company, {
          planKey: 'growth',
          billingCycle: 'monthly',
          method: 'transfer',
          phone: '0800 000 0000',
          receiptEmail: 'group-accounts@example.test',
        })
      ).data;
      const { data } = await h.api(
        'GET',
        `/api/billing/transfers/${reference}`,
        { token: company.token },
      );
      expect(data.bank.isTheirOwn).toBe(true);
      given.push(data.bank.accountNumber);
    }
    expect(new Set(given).size).toBe(2);
  });

  it('pays the next period from a transfer that comes near the due date', async () => {
    const company = await onGrowth(5);
    const accountNumber = String(Date.now()).slice(-10);
    await h.sql(
      `insert into billing_accounts (company_id, account_number, account_name, bank_name)
       values ($1, $2, 'CentaHR / Test', 'Test Bank')`,
      [company.companyId, accountNumber],
    );
    const before = await billing(company);
    await transfer(`t-${accountNumber}`, 35000, accountNumber);
    const after = await billing(company);
    expect(after.currentPeriodStart).toBe(before.currentPeriodEnd);
    expect(after.creditNGN).toBe(0);
  });

  it('confirms a transfer to our own account by hand', async () => {
    const company = await onGrowth(3);
    await h.sql(
      `update companies set billing_phone = '0800 000 0000' where id = $1`,
      [company.companyId],
    );
    jest
      .spyOn(paystack, 'createAccountNumber')
      .mockRejectedValue(new PaystackRefusal('Not turned on'));
    const { reference } = (
      await checkout(company, { renew: true, method: 'transfer' })
    ).data;
    const { data } = await h.api('GET', `/api/billing/transfers/${reference}`, {
      token: company.token,
    });
    expect(data.bank).toMatchObject({
      accountNumber: '0000000000',
      isTheirOwn: false,
      narration: reference,
    });

    const payments = h.get(BillingPaymentsService);
    expect(await payments.recordTransfer(reference)).toMatchObject({
      status: 'paid',
    });
    await payments.recordTransfer(reference);
    expect((await history(company)).length).toBe(1);
  });

  // ---- On the due date ----

  it('charges the saved card on the due date, once', async () => {
    const company = await onGrowth(0);
    await withCard(company.companyId);
    const charged = jest
      .spyOn(paystack, 'chargeCard')
      .mockImplementation((input) =>
        Promise.resolve(charge(input.reference, input.amountNGN)),
      );
    const payments = h.get(BillingPaymentsService);
    await payments.chargeWhatIsDue();
    await payments.chargeWhatIsDue();

    const ours = charged.mock.calls.filter(
      ([input]) => input.companyId === company.companyId,
    );
    expect(ours).toHaveLength(1);
    expect(ours[0][0]).toMatchObject({
      token: 'AUTH_secret',
      email: 'payer@example.test',
      amountNGN: 35000,
    });
    const [payment] = await history(company);
    expect(payment).toMatchObject({ status: 'paid', kind: 'renewal' });
    expect((await billing(company)).daysUntilDue).toBeGreaterThan(27);
  });

  it('says so when the card is declined, and tries again on day 3', async () => {
    const company = await onGrowth(0);
    await withCard(company.companyId);
    await h.sql(`update companies set billing_email = $2 where id = $1`, [
      company.companyId,
      `accounts-${company.companyId}@example.test`,
    ]);
    const charged = jest
      .spyOn(paystack, 'chargeCard')
      .mockImplementation((input) =>
        Promise.resolve(
          charge(input.reference, input.amountNGN, {
            status: 'failed',
            reason: 'Insufficient Funds',
          }),
        ),
      );
    const payments = h.get(BillingPaymentsService);
    const tries = () =>
      charged.mock.calls.filter(
        ([input]) => input.companyId === company.companyId,
      ).length;

    await payments.chargeWhatIsDue();
    await payments.chargeWhatIsDue();
    expect(tries()).toBe(1);
    const page = await billing(company);
    expect(page.declined).toMatchObject({
      card: 'Visa ending 4081',
      reason: 'Insufficient Funds',
    });
    expect(
      (new Date(page.declined.nextTries[0]).getTime() -
        new Date(page.dueAt).getTime()) /
        DAY,
    ).toBe(3);
    const [email] = await h.emailsTo(
      `accounts-${company.companyId}@example.test`,
      /didn’t go through/,
    );
    expect(email.html).toContain('Visa ending 4081');

    // "Pay now" fails too. It isn't one of our tries.
    const again = await h.api('POST', '/api/billing/pay-now', {
      token: company.token,
    });
    expect(again.data).toMatchObject({ status: 'failed' });
    expect((await billing(company)).declined.triedAt).toHaveLength(1);

    // There's money in the account now.
    charged.mockImplementation((input) =>
      Promise.resolve(charge(input.reference, input.amountNGN)),
    );
    const paid = await h.api('POST', '/api/billing/pay-now', {
      token: company.token,
    });
    expect(paid.data).toMatchObject({ status: 'paid' });
    expect(await billing(company)).toMatchObject({
      declined: null,
      status: 'active',
    });
  });

  it('keeps Paystack’s own wording out of what they read', async () => {
    const company = await onGrowth(0);
    await withCard(company.companyId);
    jest
      .spyOn(paystack, 'chargeCard')
      .mockRejectedValue(new PaystackRefusal('Authorization code is invalid'));
    await h.get(BillingPaymentsService).chargeWhatIsDue();
    expect((await billing(company)).declined).toMatchObject({
      card: 'Visa ending 4081',
      reason: null,
    });

    jest
      .spyOn(paystack, 'openPayment')
      .mockRejectedValue(
        new PaystackRefusal('"email" must be a valid email', 'invalid_params'),
      );
    const opened = await checkout(company, {
      renew: true,
      method: 'card',
      receiptEmail: 'accounts@example.test',
    });
    expect(opened.status).toBe(400);
    expect(JSON.stringify(opened.json)).toContain(
      'Paystack doesn’t accept accounts@example.test',
    );
  });

  it('looks up a charge it never heard back about, instead of repeating it', async () => {
    const company = await onGrowth(0);
    await withCard(company.companyId);
    const charged = jest
      .spyOn(paystack, 'chargeCard')
      .mockRejectedValue(new Error('timeout'));
    const payments = h.get(BillingPaymentsService);
    await payments.chargeWhatIsDue();
    const repeat = await h.api('POST', '/api/billing/pay-now', {
      token: company.token,
    });
    expect(repeat.status).toBe(400);
    expect(
      charged.mock.calls.filter(
        ([input]) => input.companyId === company.companyId,
      ),
    ).toHaveLength(1);

    jest
      .spyOn(paystack, 'findPayment')
      .mockImplementation((reference) =>
        Promise.resolve(charge(reference, 35000)),
      );
    jest.spyOn(paystack, 'paymentsFrom').mockResolvedValue([]);
    await payments.catchUp(new Date(Date.now() + 10 * 60_000));
    const [payment] = await history(company);
    expect(payment).toMatchObject({ status: 'paid' });
  });

  // ---- Moving down ----

  it('moves down when the paid period ends, unless they change their mind', async () => {
    const company = await onGrowth(12);
    const move = () =>
      h.api('POST', '/api/billing/change', {
        token: company.token,
        body: {
          planKey: 'starter',
          billingCycle: 'monthly',
          reason: 'It costs too much',
        },
      });
    expect((await move()).status).toBe(200);
    expect(await billing(company)).toMatchObject({
      planName: 'Growth',
      change: { planName: 'Starter' },
      nextPayment: { planName: 'Starter', amountNGN: 15000 },
    });
    await h.api('DELETE', '/api/billing/change', { token: company.token });
    expect((await billing(company)).change).toBeNull();

    await move();
    const yesterday = new Date(Date.now() - DAY);
    await setSubscription(company.companyId, {
      next_change_at: yesterday,
      current_period_end: yesterday,
    });
    expect((await billing(company)).planName).toBe('Starter');
    await h.get(BillingCron).run();
    const [row] = await h.sql<{ plan_id: string; next_plan_id: string | null }>(
      'select plan_id, next_plan_id from company_subscriptions where company_id = $1',
      [company.companyId],
    );
    expect(row).toEqual({
      plan_id: await planId('starter'),
      next_plan_id: null,
    });
    expect(await billing(company)).toMatchObject({
      status: 'past_due',
      planName: 'Starter',
    });
  });

  it('won’t move up for free, or down at a cost', async () => {
    const company = await onGrowth(12);
    const up = await h.api('POST', '/api/billing/change', {
      token: company.token,
      body: { planKey: 'pro', billingCycle: 'monthly' },
    });
    expect(up.status).toBe(400);
    const down = await checkout(company, {
      planKey: 'starter',
      billingCycle: 'monthly',
      method: 'card',
    });
    expect(down.status).toBe(400);
    const odd = await checkout(company, {
      planKey: 'pro',
      billingCycle: 'quarterly',
      method: 'card',
    });
    expect(odd.status).toBe(400);
  });

  // ---- Who may ----

  it('lets HR pay only where there’s no admin', async () => {
    const alone = await signUp('hr_manager');
    expect(await billing(alone)).toMatchObject({ canManage: true });
    payOnPage();
    const order = {
      planKey: 'growth',
      billingCycle: 'monthly',
      method: 'card',
    };
    expect((await checkout(alone, order)).status).toBe(200);

    // An admin joins them.
    const admin = await signUp();
    await h.sql(
      `update users
          set company_id = $1,
              is_verified = true,
              company_role_id = (select id from company_roles where company_id = $1 and name = 'admin')
        where id = $2`,
      [alone.companyId, admin.userId],
    );
    expect(await billing(alone)).toMatchObject({ canManage: false });
    for (const [method, path, body] of [
      ['POST', 'checkout', order],
      ['POST', 'pay-now', undefined],
      ['POST', 'card', undefined],
      ['PATCH', 'auto-pay', { on: true }],
      ['POST', 'change', { planKey: 'starter', billingCycle: 'monthly' }],
      ['DELETE', 'change', undefined],
      ['PATCH', 'details', { billingPhone: '0800 000 0000' }],
      ['GET', 'usage', undefined],
    ] as const) {
      const res = await h.api(method, `/api/billing/${path}`, {
        token: alone.token,
        body,
      });
      expect([path, res.status]).toEqual([path, 403]);
    }
  });

  it('keeps one company’s payments from another', async () => {
    const [ours, theirs] = [await signUp(), await signUp()];
    payOnPage();
    const { reference } = (
      await checkout(ours, {
        planKey: 'growth',
        billingCycle: 'monthly',
        method: 'card',
      })
    ).data;
    const { data } = await confirm(ours, reference);
    expect((await confirm(theirs, reference)).status).toBe(404);
    for (const path of [
      `transfers/${reference}`,
      `payments/${data.id}/receipt`,
    ]) {
      const res = await h.api('GET', `/api/billing/${path}`, {
        token: theirs.token,
      });
      expect(res.status).toBe(404);
    }
    expect(await history(theirs)).toEqual([]);

    const pdf = await h.download(
      `/api/billing/payments/${data.id}/receipt`,
      ours.token,
    );
    expect(pdf.status).toBe(200);
    expect(pdf.contentType).toBe('application/pdf');
    expect(pdf.disposition).toContain(`${data.receiptNumber}.pdf`);
    const page = pdf.body.toString();
    expect(page).toContain(data.receiptNumber);
    expect(page).toContain('Visa ending 4081');
    expect(page).toContain('Total paid</td><td>₦35,000');
  });

  it('still works for a company that’s read-only', async () => {
    const company = await signUp();
    await setSubscription(company.companyId, {
      trial_ends_at: new Date(Date.now() - DAY),
    });
    payOnPage();
    expect(await billing(company)).toMatchObject({ readOnly: true });
    const { reference } = (
      await checkout(company, {
        planKey: 'growth',
        billingCycle: 'monthly',
        method: 'card',
      })
    ).data;
    await confirm(company, reference);
    expect(await billing(company)).toMatchObject({
      readOnly: false,
      planName: 'Growth',
      freeUntil: null,
    });
  });

  it('counts what the company uses', async () => {
    const company = await signUp();
    const { status, data } = await h.api('GET', '/api/billing/usage', {
      token: company.token,
    });
    expect(status).toBe(200);
    expect(data).toMatchObject({
      payroll: { runs: 0, lastRunOn: null },
      reimbursements: { waiting: 0 },
      salaryAdvances: { people: 0, owedNGN: 0 },
      jobs: 0,
    });
  });
});
