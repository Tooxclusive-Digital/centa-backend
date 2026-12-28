import {
  addBillingCycle,
  amountDue,
  monthlyPrice,
  isSubscriptionUsable,
  nextPeriod,
  noticeStage,
  shouldSendRenewalNotice,
} from './subscription-rules';

const now = new Date('2026-12-01T09:00:00Z');
const days = (n: number) => new Date(now.getTime() + n * 24 * 60 * 60 * 1000);

describe('subscription rules', () => {
  it('keeps a company usable without a subscription row', () => {
    expect(isSubscriptionUsable(null, now)).toBe(true);
  });

  it('ends a trial on its last day, with no grace', () => {
    const trial = { status: 'trialing' as const, currentPeriodEnd: null };
    expect(isSubscriptionUsable({ ...trial, trialEndsAt: days(1) }, now)).toBe(
      true,
    );
    expect(isSubscriptionUsable({ ...trial, trialEndsAt: days(-1) }, now)).toBe(
      false,
    );
  });

  it('gives a lapsed paid period eight days of grace', () => {
    const paid = { status: 'past_due' as const, trialEndsAt: null };
    expect(
      isSubscriptionUsable({ ...paid, currentPeriodEnd: days(-7) }, now),
    ).toBe(true);
    expect(
      isSubscriptionUsable({ ...paid, currentPeriodEnd: days(-9) }, now),
    ).toBe(false);
  });

  it('locks a cancelled subscription', () => {
    expect(
      isSubscriptionUsable(
        { status: 'cancelled', trialEndsAt: null, currentPeriodEnd: days(30) },
        now,
      ),
    ).toBe(false);
  });

  const active = (
    end: Date,
    noticeFor: Date | null = null,
    stage: number | null = null,
  ) => ({
    status: 'active' as const,
    trialEndsAt: null,
    currentPeriodEnd: end,
    renewalNoticeFor: noticeFor,
    renewalNoticeStage: stage,
  });

  it('sends the first notice a week before the due date', () => {
    expect(shouldSendRenewalNotice(active(days(10)), now)).toBe(false);
    expect(shouldSendRenewalNotice(active(days(7)), now)).toBe(true);
    expect(noticeStage(active(days(7)), now)).toBe(7);
  });

  it('sends reminders 3 days and 1 day before, once each', () => {
    const due = days(3);
    expect(noticeStage(active(due), now)).toBe(3);
    expect(shouldSendRenewalNotice(active(due, due, 7), now)).toBe(true);
    expect(shouldSendRenewalNotice(active(due, due, 3), now)).toBe(false);
    expect(noticeStage(active(days(1)), now)).toBe(1);
    expect(shouldSendRenewalNotice(active(days(1), days(1), 3), now)).toBe(
      true,
    );
    expect(shouldSendRenewalNotice(active(days(1), days(1), 1), now)).toBe(
      false,
    );
  });

  it('sends one late notice after the due date only if none went out', () => {
    expect(shouldSendRenewalNotice(active(days(-2)), now)).toBe(true);
    expect(shouldSendRenewalNotice(active(days(-2), days(-2), 1), now)).toBe(
      false,
    );
    expect(shouldSendRenewalNotice(active(days(-9)), now)).toBe(false);
  });

  it('starts over for a new due date', () => {
    expect(shouldSendRenewalNotice(active(days(3), days(-30), 1), now)).toBe(
      true,
    );
  });

  it('starts the next period at the end of the current one when paid early', () => {
    const period = nextPeriod(
      { status: 'active', trialEndsAt: null, currentPeriodEnd: days(5) },
      'monthly',
      now,
    );
    expect(period.start).toEqual(days(5));
    expect(period.end).toEqual(addBillingCycle(days(5), 'monthly'));
  });

  it('keeps the free days when a trial is paid for early', () => {
    const trial = { status: 'trialing' as const, currentPeriodEnd: null };
    const start = (trialEndsAt: Date | null) =>
      nextPeriod({ ...trial, trialEndsAt }, 'annual', now).start;
    expect(start(days(9))).toEqual(days(9));
    expect(start(days(-2))).toEqual(now);
    expect(start(null)).toEqual(now);
  });

  it('carries on from the due date when paid in the days of grace', () => {
    const lapsed = (n: number) =>
      nextPeriod(
        { status: 'past_due', trialEndsAt: null, currentPeriodEnd: days(n) },
        'monthly',
        now,
      ).start;
    expect(lapsed(-3)).toEqual(days(-3));
    // The account was read-only by then, so those days aren't charged.
    expect(lapsed(-9)).toEqual(now);
  });

  it('starts from today after a subscription was cancelled', () => {
    expect(
      nextPeriod(
        { status: 'cancelled', trialEndsAt: null, currentPeriodEnd: days(20) },
        'monthly',
        now,
      ).start,
    ).toEqual(now);
  });

  it('sends one notice, beforehand, when the card is charged', () => {
    const notice = (end: Date, sentFor: Date | null = null) =>
      shouldSendRenewalNotice(active(end, sentFor, 7), now, true);
    expect(notice(days(7))).toBe(true);
    expect(notice(days(3), days(3))).toBe(false);
    expect(notice(days(-1))).toBe(false);
  });
});

describe('plan pricing', () => {
  const growth = { pricePerEmployeeNGN: 1500, minimumMonthlyNGN: 35000 };

  it('charges each active employee, or the minimum if that is higher', () => {
    expect(monthlyPrice(growth, 40)).toBe(60000);
    expect(monthlyPrice(growth, 10)).toBe(35000);
    expect(monthlyPrice(growth, 0)).toBe(35000);
  });

  it('has no price for a plan priced by agreement', () => {
    expect(
      monthlyPrice({ pricePerEmployeeNGN: null, minimumMonthlyNGN: null }, 300),
    ).toBeNull();
  });

  it('charges the months in the cycle, with two free a year', () => {
    const due = (billingCycle: 'monthly' | 'quarterly' | 'annual') =>
      amountDue({ amountNGN: null, billingCycle }, growth, 40);
    expect(due('monthly')).toBe(60000);
    expect(due('quarterly')).toBe(180000);
    expect(due('annual')).toBe(600000);
  });

  it('uses an agreed amount over the plan price', () => {
    expect(
      amountDue({ amountNGN: 250000, billingCycle: 'monthly' }, growth, 40),
    ).toBe(250000);
  });
});
