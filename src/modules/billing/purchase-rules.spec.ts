import {
  basisOf,
  cardTryIsDue,
  choosePlan,
  creditFor,
  freeUntil,
  hasUnpaidChange,
  nextCardTry,
  paidPlanId,
  renewalBill,
  subscriptionAfter,
  withDueChange,
  withVat,
  type Bill,
  type Choice,
  type PricedPlan,
  type SubscriptionState,
} from './purchase-rules';
import type { BillingCycle } from './schema/company-subscriptions.schema';

const plan = (
  key: string,
  rank: number,
  each: number | null,
  minimum: number | null,
): PricedPlan => ({
  id: key,
  key,
  name: key[0].toUpperCase() + key.slice(1),
  rank,
  pricePerEmployeeNGN: each,
  minimumMonthlyNGN: minimum,
});
const starter = plan('starter', 1, 800, 15000);
const growth = plan('growth', 2, 1500, 35000);
const pro = plan('pro', 3, 2500, 60000);
const enterprise = plan('enterprise', 4, null, null);
const plans = [starter, growth, pro, enterprise];

const day = (text: string) => new Date(`${text}T09:00:00Z`);
/** 18 days before the period ends. */
const now = day('2026-12-27');

/** On Growth, paid monthly to 14 January. */
const paying: SubscriptionState = {
  status: 'active',
  planId: 'growth',
  billingCycle: 'monthly',
  amountNGN: null,
  trialEndsAt: day('2026-06-14'),
  currentPeriodStart: day('2026-12-14'),
  currentPeriodEnd: day('2027-01-14'),
  periodValueNGN: 60000,
  nextPlanId: null,
  nextBillingCycle: null,
  nextChangeAt: null,
};
const trialing: SubscriptionState = {
  ...paying,
  status: 'trialing',
  planId: 'pro',
  trialEndsAt: day('2027-01-05'),
  currentPeriodStart: null,
  currentPeriodEnd: null,
  periodValueNGN: null,
};

const choose = (
  sub: SubscriptionState,
  chosen: PricedPlan,
  billingCycle: BillingCycle = 'monthly',
  people = 40,
  at = now,
) => choosePlan(sub, plans, { plan: chosen, billingCycle }, people, at);

const billOf = (choice: Choice): Bill => {
  if (choice.action !== 'pay') throw new Error(`Got ${choice.action}`);
  return choice.bill;
};
/** The subscription once this has been paid for. */
const pay = (sub: SubscriptionState, bill: Bill, at = now) => ({
  ...sub,
  ...subscriptionAfter(sub, { ...bill, planId: bill.plan.id }, 'pro', at),
});

describe('moving up part way through a period', () => {
  it('charges the days left, less what’s unused', () => {
    const bill = billOf(choose(paying, pro));
    expect(bill.lines.map((line) => line.amount)).toEqual([58065, -34839]);
    expect(bill.amountNGN).toBe(23226);
    expect(bill.lines[0].note).toBe('40 people, 18 of 31 days');
    expect(bill.periodEnd).toEqual(day('2027-01-14'));

    const after = pay(paying, bill);
    expect(after.planId).toBe('pro');
    expect(after.currentPeriodEnd).toEqual(day('2027-01-14'));
    expect(after.periodValueNGN).toBe(100000);
  });

  it('adds a whole year after the period when paying yearly', () => {
    const bill = billOf(choose(paying, pro, 'annual'));
    expect(bill.amountNGN).toBe(1023226);
    expect(bill.periodEnd).toEqual(day('2028-01-14'));
  });

  it('adds a year of the same plan', () => {
    const bill = billOf(choose(paying, growth, 'annual'));
    expect(bill.amountNGN).toBe(600000);
    expect(pay(paying, bill).currentPeriodStart).toEqual(day('2027-01-14'));
  });

  it('never gives more back than the new plan costs', () => {
    const had50 = { ...paying, periodValueNGN: 150000 };
    expect(billOf(choose(had50, pro)).amountNGN).toBe(0);
  });

  it('lets go of an amount too small to charge', () => {
    const almost = { ...paying, periodValueNGN: 99950 };
    expect(billOf(choose(almost, pro)).amountNGN).toBe(0);
  });

  it('charges for the next period too when that is already paid', () => {
    const renewed = pay(paying, renewalBill(paying, plans, 40, now)!);
    const bill = billOf(choose(renewed, pro));
    // 49 days: 18 left of this period, and the 31 of the next.
    expect(bill.lines[0].note).toBe('40 people, 49 days');
    expect(bill.amountNGN).toBe(
      Math.round((100000 * 49) / 31) - Math.round((60000 * 49) / 31),
    );
  });
});

describe('moving down', () => {
  it('waits for the end of the paid period', () => {
    expect(choose(paying, starter)).toEqual({
      action: 'later',
      from: day('2027-01-14'),
    });
  });

  it('treats paying more often the same way', () => {
    const yearly: SubscriptionState = { ...paying, billingCycle: 'annual' };
    expect(choose(yearly, growth).action).toBe('later');
    expect(choose(yearly, pro).action).toBe('ask');
  });

  const goingDown: SubscriptionState = {
    ...paying,
    nextPlanId: 'starter',
    nextBillingCycle: 'monthly',
    nextChangeAt: day('2027-01-14'),
  };

  it('bills the new plan next, and changes on the day', () => {
    const bill = renewalBill(goingDown, plans, 40, now)!;
    expect(bill.plan.key).toBe('starter');
    expect(bill.amountNGN).toBe(32000);
    // Paid early: Growth stays until the day.
    const after = pay(goingDown, bill);
    expect(after.planId).toBe('growth');
    expect(after.nextPlanId).toBe('starter');
    expect(withDueChange(after, day('2027-01-15')).planId).toBe('starter');
    expect(withDueChange(after, day('2027-01-15')).periodValueNGN).toBe(32000);
  });

  it('happens on the day, paid for or not', () => {
    const later = withDueChange(goingDown, day('2027-01-15'));
    expect(later.planId).toBe('starter');
    expect(later.nextChangeAt).toBeNull();
    expect(later.periodValueNGN).toBeNull();
  });

  it('is dropped by moving up instead', () => {
    const after = pay(goingDown, billOf(choose(goingDown, pro)));
    expect(after.planId).toBe('pro');
    expect(after.nextPlanId).toBeNull();
  });

  it('can be undone until it’s paid for', () => {
    expect(hasUnpaidChange(goingDown)).toBe(true);
    const paid = pay(goingDown, renewalBill(goingDown, plans, 40, now)!);
    expect(hasUnpaidChange(paid)).toBe(false);
    expect(choose(paid, pro).action).toBe('ask');
  });
});

describe('paying during the trial', () => {
  const bill = billOf(choose(trialing, growth));
  const paid = pay(trialing, bill);

  it('starts the period when the free days end', () => {
    expect(bill.amountNGN).toBe(60000);
    expect(bill.periodStart).toEqual(day('2027-01-05'));
    expect(paid.currentPeriodEnd).toEqual(day('2027-02-05'));
  });

  it('keeps Pro until then', () => {
    expect(paid.planId).toBe('pro');
    expect(paidPlanId(paid)).toBe('growth');
    expect(freeUntil(paid, now)).toEqual(day('2027-01-05'));
    expect(withDueChange(paid, day('2027-01-06')).planId).toBe('growth');
    expect(choose(paid, growth).action).toBe('current');
  });

  it('can still move up, for the whole of what was paid', () => {
    const up = billOf(choose(paid, pro));
    expect(up.amountNGN).toBe(40000);
    const after = pay(paid, up);
    expect(after.planId).toBe('pro');
    expect(after.nextPlanId).toBeNull();
  });

  it('starts today once the trial is over', () => {
    const late = billOf(
      choose(trialing, growth, 'monthly', 40, day('2027-01-09')),
    );
    expect(late.startsWhenPaid).toBe(true);
    // Paid two days after it was shown: the month starts then.
    const after = pay(trialing, late, day('2027-01-11'));
    expect(after.planId).toBe('growth');
    expect(after.currentPeriodStart).toEqual(day('2027-01-11'));
    expect(after.currentPeriodEnd).toEqual(day('2027-02-11'));
  });
});

describe('what a bill says', () => {
  it('uses the plan’s minimum for a small team', () => {
    const bill = billOf(choose(trialing, growth, 'annual', 9));
    expect(bill.amountNGN).toBe(350000);
    expect(bill.lines[0]).toEqual({
      label: 'Growth for a year from 5 January 2027',
      note: '9 people, at the plan’s minimum of ₦35,000 a month, two months free',
      amount: 350000,
    });
  });

  it('counts people again for each renewal', () => {
    expect(renewalBill(paying, plans, 42, now)!.amountNGN).toBe(63000);
  });

  it('charges what was agreed, and won’t change that online', () => {
    const agreed: SubscriptionState = {
      ...paying,
      planId: 'enterprise',
      amountNGN: 2000000,
    };
    expect(renewalBill(agreed, plans, 900, now)!.amountNGN).toBe(2000000);
    expect(choose(agreed, pro).action).toBe('ask');
    expect(choose(paying, enterprise).action).toBe('ask');
    expect(choose(trialing, enterprise).action).toBe('ask');
  });

  it('has no renewal in a trial, or for a price nobody agreed', () => {
    expect(renewalBill(trialing, plans, 40, now)).toBeNull();
    expect(
      renewalBill({ ...paying, planId: 'enterprise' }, plans, 40, now),
    ).toBeNull();
  });

  it('carries on from the due date in the days of grace', () => {
    const at = day('2027-01-17');
    const bill = billOf(choose(paying, growth, 'monthly', 40, at));
    expect(bill.kind).toBe('renewal');
    expect(bill.periodStart).toEqual(day('2027-01-14'));
    expect(pay(paying, bill, at).currentPeriodEnd).toEqual(day('2027-02-14'));
  });
});

describe('credit', () => {
  it('goes towards the bill, leaving nothing or enough to charge', () => {
    expect(creditFor(60000, 0)).toBe(0);
    expect(creditFor(60000, 100)).toBe(100);
    expect(creditFor(60000, 90000)).toBe(60000);
    expect(creditFor(60000, 59950)).toBe(59900);
    expect(creditFor(60000, -5)).toBe(0);
  });
});

describe('basisOf', () => {
  it('changes when the plan or the period does, and not otherwise', () => {
    const before = basisOf(paying, now);
    expect(basisOf({ ...paying, status: 'past_due' }, now)).toBe(before);
    expect(basisOf(pay(paying, billOf(choose(paying, pro))), now)).not.toBe(
      before,
    );
    expect(
      basisOf(pay(paying, renewalBill(paying, plans, 40, now)!), now),
    ).not.toBe(before);
  });
});

describe('trying the card', () => {
  const due = day('2027-01-14');
  const isDue = (tries: number, last: string | null, at: string) =>
    cardTryIsDue(due, tries, last ? day(last) : null, day(at));

  it('tries on the day, then 3 and 6 days later', () => {
    expect(isDue(0, null, '2027-01-13')).toBe(false);
    expect(isDue(0, null, '2027-01-14')).toBe(true);
    expect(isDue(1, '2027-01-14', '2027-01-16')).toBe(false);
    expect(isDue(1, '2027-01-14', '2027-01-17')).toBe(true);
    expect(isDue(2, '2027-01-17', '2027-01-20')).toBe(true);
    expect(isDue(3, '2027-01-20', '2027-01-21')).toBe(false);
    expect(nextCardTry(due, 3)).toBeNull();
  });

  it('never tries twice on one day', () => {
    expect(isDue(1, '2027-01-18', '2027-01-18')).toBe(false);
  });
});

describe('VAT', () => {
  const added = (bill: Bill) =>
    bill.lines.reduce((sum, line) => sum + line.amount, 0);

  it('is added to a plan’s price', () => {
    const bill = withVat(renewalBill(paying, plans, 42, now)!, 7.5, false);
    expect(bill.lines).toHaveLength(2);
    expect(bill.lines[1]).toEqual({
      label: 'VAT',
      note: '7.5% of ₦63,000',
      amount: 4725,
      vat: true,
    });
    expect(bill.amountNGN).toBe(67725);
    // A later change of plan is worked out from the price itself.
    expect(bill.periodValueNGN).toBe(63000);
  });

  it('is part of a price agreed with a company', () => {
    const sub = { ...paying, amountNGN: 50000 };
    const bill = withVat(renewalBill(sub, plans, 42, now)!, 7.5, true);
    expect(bill.amountNGN).toBe(50000);
    expect(bill.lines.map((line) => line.amount)).toEqual([46512, 3488]);
  });

  it('is only on the difference when moving up', () => {
    const before = billOf(choose(paying, pro));
    const bill = withVat(before, 7.5, false);
    expect(bill.amountNGN).toBe(Math.round(before.amountNGN * 1.075));
    expect(added(bill)).toBe(bill.amountNGN);
  });

  it('leaves a bill alone when there’s none, or nothing to pay', () => {
    const bill = renewalBill(paying, plans, 42, now)!;
    expect(withVat(bill, 0, false)).toBe(bill);
    const free = { ...bill, amountNGN: 0 };
    expect(withVat(free, 7.5, false)).toBe(free);
  });
});
