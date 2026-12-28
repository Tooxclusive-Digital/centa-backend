import { formatInTimeZone } from 'date-fns-tz';
import type {
  BillingCycle,
  CompanySubscription,
} from './schema/company-subscriptions.schema';
import type { SubscriptionPlan } from './schema/subscription-plans.schema';
import type { BillLine, PaymentKind } from './schema/billing-payments.schema';
import {
  CHARGED_MONTHS,
  CYCLE_MONTHS,
  DAY_MS,
  addBillingCycle,
  monthlyPrice,
  nextPeriod,
} from './subscription-rules';

/*
 * What a company pays when it picks a plan. Nothing here reads or writes
 * anything: it's given the subscription, the plans, the headcount and the
 * time, and works out the bill.
 */

/** Paystack won't take less, so a bill smaller than this is let go. */
export const SMALLEST_CHARGE_NGN = 100;
/** Days after the due date that a saved card is tried: at once, 3 and 6. */
export const CARD_TRY_DAYS = [0, 3, 6] as const;

export const BILLING_TIME_ZONE = 'Africa/Lagos';
/** The date where our billing runs, as 2027-01-14. */
export const billingDay = (date: Date) =>
  formatInTimeZone(date, BILLING_TIME_ZONE, 'yyyy-MM-dd');
const shortDay = (date: Date) =>
  formatInTimeZone(date, BILLING_TIME_ZONE, 'd MMMM');
export const longDay = (date: Date) =>
  formatInTimeZone(date, BILLING_TIME_ZONE, 'd MMMM yyyy');

export type SubscriptionState = Pick<
  CompanySubscription,
  | 'status'
  | 'planId'
  | 'billingCycle'
  | 'amountNGN'
  | 'trialEndsAt'
  | 'currentPeriodStart'
  | 'currentPeriodEnd'
  | 'periodValueNGN'
  | 'nextPlanId'
  | 'nextBillingCycle'
  | 'nextChangeAt'
>;

export type PricedPlan = Pick<
  SubscriptionPlan,
  'id' | 'key' | 'name' | 'rank' | 'pricePerEmployeeNGN' | 'minimumMonthlyNGN'
>;

export type Bill = {
  kind: PaymentKind;
  plan: PricedPlan;
  billingCycle: BillingCycle;
  people: number;
  lines: BillLine[];
  amountNGN: number;
  periodStart: Date;
  periodEnd: Date;
  /** The period starts the day it's paid, rather than on periodStart. */
  startsWhenPaid: boolean;
  /** What the whole period is worth, for a change part way through it. */
  periodValueNGN: number;
  /** When the plan takes over, if that's later than when it's paid. */
  planFrom: Date | null;
  dueAt: Date | null;
};

/**
 * What picking a plan would do: be paid for now; start later, with nothing
 * to pay; nothing, as they have it already; or need a conversation.
 */
export type Choice =
  | { action: 'pay'; bill: Bill }
  | { action: 'later'; from: Date }
  | { action: 'current' }
  | { action: 'ask'; why: string };

/** Dates come back from the cache as text. */
const at = (value: Date | string | null | undefined) =>
  value ? new Date(value) : null;

export const peopleLabel = (n: number) =>
  `${n} ${n === 1 ? 'person' : 'people'}`;

/** The subscription as it stands now: a change that has come due has happened. */
export function withDueChange<T extends SubscriptionState>(
  sub: T,
  now = new Date(),
): T {
  const when = at(sub.nextChangeAt);
  if (!when || when > now) return sub;
  return {
    ...sub,
    planId: sub.nextPlanId ?? sub.planId,
    billingCycle: sub.nextBillingCycle ?? sub.billingCycle,
    // Unless the period from then on is paid for, this is the old plan's.
    periodValueNGN: hasUnpaidChange(sub) ? null : sub.periodValueNGN,
    nextPlanId: null,
    nextBillingCycle: null,
    nextChangeAt: null,
  };
}

/** The end of the free days still to run for a company that paid in its trial. */
export function freeUntil(sub: SubscriptionState, now = new Date()) {
  const trialEnd = at(sub.trialEndsAt);
  const start = at(sub.currentPeriodStart);
  const paidInTrial =
    sub.status === 'active' && trialEnd && start && start >= trialEnd;
  return paidInTrial && trialEnd > now ? trialEnd : null;
}

/** The plan the paid period is for: not always the one in use today. */
export function paidPlanId(sub: SubscriptionState) {
  const change = at(sub.nextChangeAt);
  const start = at(sub.currentPeriodStart);
  return change && start && start >= change && sub.nextPlanId
    ? sub.nextPlanId
    : sub.planId;
}

/** A change is decided, and the period after it hasn't been paid for yet. */
export function hasUnpaidChange(sub: SubscriptionState) {
  const change = at(sub.nextChangeAt);
  const start = at(sub.currentPeriodStart);
  return Boolean(change && !(start && start >= change));
}

/** One cycle on a plan, or null when its price is by agreement. */
export function cyclePrice(
  plan: PricedPlan,
  cycle: BillingCycle,
  people: number,
) {
  const month = monthlyPrice(plan, people);
  return month === null ? null : month * CHARGED_MONTHS[cycle];
}

const CYCLE_WORDS: Record<BillingCycle, string> = {
  monthly: 'a month',
  quarterly: 'three months',
  semiannual: 'six months',
  annual: 'a year',
};

/** How a price was reached: "40 people at ₦1,500 a month, two months free". */
function priceNote(plan: PricedPlan, cycle: BillingCycle, people: number) {
  const month = monthlyPrice(plan, people);
  const each = plan.pricePerEmployeeNGN;
  if (month === null || each === null) return null;
  const naira = (n: number) => `₦${n.toLocaleString('en-NG')}`;
  const base =
    month > each * people
      ? `${peopleLabel(people)}, at the plan’s minimum of ${naira(month)} a month`
      : `${peopleLabel(people)} at ${naira(each)} a month`;
  return cycle === 'annual' ? `${base}, two months free` : base;
}

function periodLine(
  plan: PricedPlan,
  cycle: BillingCycle,
  start: Date,
  amount: number,
  note: string | null,
): BillLine {
  return {
    label: `${plan.name} for ${CYCLE_WORDS[cycle]} from ${longDay(start)}`,
    note,
    amount,
  };
}

/**
 * The bill for the next period: the plan as it is, or as it will be once a
 * change already decided takes over. Null when no price has been agreed.
 */
export function renewalBill(
  sub: SubscriptionState,
  plans: readonly PricedPlan[],
  people: number,
  now = new Date(),
): Bill | null {
  const change = at(sub.nextChangeAt);
  const plan = plans.find((p) => p.id === (sub.nextPlanId ?? sub.planId));
  const due = at(sub.currentPeriodEnd);
  if (!plan || !due || sub.status === 'trialing') return null;
  const billingCycle = sub.nextBillingCycle ?? sub.billingCycle;
  const price = sub.amountNGN ?? cyclePrice(plan, billingCycle, people);
  if (price === null) return null;
  const { start, end } = nextPeriod(sub, billingCycle, now);
  return {
    kind: 'renewal',
    plan,
    billingCycle,
    people,
    lines: [
      periodLine(
        plan,
        billingCycle,
        start,
        price,
        sub.amountNGN === null
          ? priceNote(plan, billingCycle, people)
          : 'As agreed',
      ),
    ],
    amountNGN: price,
    periodStart: start,
    periodEnd: end,
    startsWhenPaid: start.getTime() === now.getTime(),
    periodValueNGN: price,
    planFrom: change && change > now ? change : null,
    dueAt: due,
  };
}

/** What picking this plan and cycle would do, and cost. */
export function choosePlan(
  given: SubscriptionState,
  plans: readonly PricedPlan[],
  want: { plan: PricedPlan; billingCycle: BillingCycle },
  people: number,
  now = new Date(),
): Choice {
  const sub = withDueChange(given, now);
  const { plan, billingCycle } = want;
  const paidFor = plans.find((p) => p.id === paidPlanId(sub));
  const agreed = sub.amountNGN !== null;
  const asIs = paidFor?.id === plan.id && billingCycle === sub.billingCycle;
  if (agreed && !asIs) {
    return {
      action: 'ask',
      why: 'Your price was agreed with you, so write to us to change plan.',
    };
  }
  const price = agreed ? sub.amountNGN : cyclePrice(plan, billingCycle, people);
  if (price === null || !paidFor) {
    return {
      action: 'ask',
      why: `We agree the price of ${plan.name} with you.`,
    };
  }

  const due = at(sub.currentPeriodEnd);
  const first = sub.status === 'trialing' || sub.status === 'cancelled' || !due;
  if (first || due <= now) {
    const { start, end } = nextPeriod(sub, billingCycle, now);
    return {
      action: 'pay',
      bill: {
        kind: first ? 'start' : 'renewal',
        plan,
        billingCycle,
        people,
        lines: [
          periodLine(
            plan,
            billingCycle,
            start,
            price,
            agreed ? 'As agreed' : priceNote(plan, billingCycle, people),
          ),
        ],
        amountNGN: price,
        periodStart: start,
        periodEnd: end,
        startsWhenPaid: start.getTime() === now.getTime(),
        periodValueNGN: price,
        planFrom: start > now && first ? start : null,
        dueAt: first ? null : due,
      },
    };
  }

  if (asIs) return { action: 'current' };
  const free = freeUntil(sub, now);
  // The next period is already paid for on another plan.
  if (!free && paidFor.id !== sub.planId) {
    return {
      action: 'ask',
      why: `You’ve already paid for ${paidFor.name}, so write to us to change it.`,
    };
  }
  const longer = CYCLE_MONTHS[billingCycle] - CYCLE_MONTHS[sub.billingCycle];
  if (plan.rank < paidFor.rank || (plan.id === paidFor.id && longer < 0)) {
    return { action: 'later', from: due };
  }
  if (longer < 0) {
    return {
      action: 'ask',
      why: `You’ve paid up to ${longDay(due)}. Move to ${plan.name} now, then change how often you pay when that ends.`,
    };
  }

  // Moving up, or paying for longer, part way through a paid period.
  const lines: BillLine[] = [];
  let periodStart = at(sub.currentPeriodStart) ?? now;
  let periodEnd = due;
  let periodValueNGN =
    sub.periodValueNGN ?? cyclePrice(paidFor, sub.billingCycle, people) ?? 0;

  if (plan.id !== paidFor.id) {
    const from = free ?? now;
    const left = Math.max(
      1,
      Math.ceil((due.getTime() - from.getTime()) / DAY_MS),
    );
    const whole = Math.max(
      1,
      Math.round((due.getTime() - periodStart.getTime()) / DAY_MS),
    );
    // More than 1 when the next period is already paid for as well.
    const share = left / whole;
    const wholePrice = cyclePrice(plan, sub.billingCycle, people) ?? 0;
    const theirs = Math.round(wholePrice * share);
    const unused = Math.min(theirs, Math.round(periodValueNGN * share));
    const note =
      left <= whole
        ? `${peopleLabel(people)}, ${left} of ${whole} days`
        : `${peopleLabel(people)}, ${left} days`;
    lines.push(
      {
        label: `${plan.name} for the ${left} ${left === 1 ? 'day' : 'days'} to ${shortDay(due)}`,
        note,
        amount: theirs,
      },
      {
        label: `Less what you’ve paid for ${paidFor.name}`,
        note,
        amount: -unused,
      },
    );
    periodValueNGN = wholePrice;
  }
  if (longer > 0) {
    lines.push(
      periodLine(
        plan,
        billingCycle,
        due,
        price,
        priceNote(plan, billingCycle, people),
      ),
    );
    periodStart = due;
    periodEnd = addBillingCycle(due, billingCycle);
    periodValueNGN = price;
  }
  const total = lines.reduce((sum, line) => sum + line.amount, 0);
  return {
    action: 'pay',
    bill: {
      kind: 'change',
      plan,
      billingCycle: longer > 0 ? billingCycle : sub.billingCycle,
      people,
      lines,
      amountNGN: total < SMALLEST_CHARGE_NGN ? 0 : total,
      periodStart,
      periodEnd,
      startsWhenPaid: false,
      periodValueNGN,
      planFrom: free,
      dueAt: null,
    },
  };
}

export const vatOn = (amountNGN: number, percent: number) =>
  Math.round((amountNGN * percent) / 100);

/**
 * A bill with VAT. Plan prices don't include it, so it's added to them. A
 * price agreed with a company is what it pays, so its VAT is part of that.
 */
export function withVat(bill: Bill, percent: number, agreed: boolean): Bill {
  if (percent <= 0 || bill.amountNGN <= 0) return bill;
  const before = agreed
    ? Math.round(bill.amountNGN / (1 + percent / 100))
    : bill.amountNGN;
  const vat = agreed ? bill.amountNGN - before : vatOn(bill.amountNGN, percent);
  return {
    ...bill,
    lines: [
      // An agreed price is always a single line.
      ...(agreed
        ? bill.lines.map((line) => ({ ...line, amount: before }))
        : bill.lines),
      {
        label: 'VAT',
        note: `${percent}% of ₦${before.toLocaleString('en-NG')}`,
        amount: vat,
        vat: true,
      },
    ],
    amountNGN: before + vat,
    periodValueNGN: agreed ? before : bill.periodValueNGN,
  };
}

/**
 * How much of a bill the credit on the account covers. Never leaves less
 * to pay than Paystack will take.
 */
export function creditFor(amountNGN: number, creditNGN: number) {
  const credit = Math.min(amountNGN, Math.max(0, Math.floor(creditNGN)));
  const left = amountNGN - credit;
  return left > 0 && left < SMALLEST_CHARGE_NGN
    ? Math.max(0, amountNGN - SMALLEST_CHARGE_NGN)
    : credit;
}

/**
 * Names the subscription a bill was worked out from. A different name when
 * the money arrives means the plan has moved on, and the bill no longer fits.
 */
export function basisOf(given: SubscriptionState, now = new Date()) {
  const sub = withDueChange(given, now);
  return [
    sub.status === 'trialing' ? 'trial' : 'paid',
    sub.planId,
    sub.billingCycle,
    at(sub.currentPeriodEnd)?.toISOString() ?? '',
    sub.nextPlanId ?? '',
  ].join('|');
}

type Bought = {
  planId: string | null;
  billingCycle: BillingCycle | null;
  periodStart: Date | null;
  periodEnd: Date | null;
  startsWhenPaid: boolean;
  periodValueNGN: number | null;
  planFrom: Date | null;
};

/** What a paid bill changes on the subscription. */
export function subscriptionAfter(
  given: SubscriptionState,
  bought: Bought,
  trialPlanId: string,
  paidAt: Date,
) {
  const sub = withDueChange(given, paidAt);
  const billingCycle = bought.billingCycle ?? sub.billingCycle;
  const planId = bought.planId ?? sub.planId;
  const start =
    bought.startsWhenPaid || !bought.periodStart ? paidAt : bought.periodStart;
  const end =
    bought.startsWhenPaid || !bought.periodEnd
      ? addBillingCycle(start, billingCycle)
      : bought.periodEnd;
  const later = bought.planFrom && bought.planFrom > paidAt;
  const planNow = !later
    ? planId
    : sub.status === 'trialing'
      ? trialPlanId
      : sub.planId;
  const switches = later && planNow !== planId;
  return {
    status: 'active' as const,
    planId: planNow,
    billingCycle,
    currentPeriodStart: start,
    currentPeriodEnd: end,
    periodValueNGN: bought.periodValueNGN,
    nextPlanId: switches ? planId : null,
    nextBillingCycle: null,
    nextChangeAt: switches ? bought.planFrom : null,
    nextChangeReason: null,
    renewalNoticeFor: null,
    renewalNoticeStage: null,
  };
}

/**
 * When a declined card is tried again, or null once it's been tried enough.
 * Never twice on one day.
 */
export function nextCardTry(dueAt: Date, triesSoFar: number) {
  const days = CARD_TRY_DAYS[triesSoFar as 0 | 1 | 2];
  return days === undefined
    ? null
    : new Date(new Date(dueAt).getTime() + days * DAY_MS);
}

/** Whether the saved card should be charged today for a period that's due. */
export function cardTryIsDue(
  dueAt: Date,
  triesSoFar: number,
  lastTryAt: Date | null,
  now = new Date(),
) {
  const next = nextCardTry(dueAt, triesSoFar);
  if (!next || billingDay(next) > billingDay(now)) return false;
  return !lastTryAt || billingDay(new Date(lastTryAt)) < billingDay(now);
}
