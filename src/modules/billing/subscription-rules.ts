import type {
  BillingCycle,
  CompanySubscription,
} from './schema/company-subscriptions.schema';
import type { SubscriptionPlan } from './schema/subscription-plans.schema';

type SubscriptionDates = Pick<
  CompanySubscription,
  'status' | 'trialEndsAt' | 'currentPeriodEnd'
>;

export const DAY_MS = 24 * 60 * 60 * 1000;

/** Days after a paid period ends before the company turns read-only. */
export const GRACE_DAYS = 8;
/** Days before the due date that a renewal notice goes out. */
export const NOTICE_DAYS = [7, 3, 1] as const;
/** How long a new company's trial lasts. */
export const TRIAL_DAYS = 21;
/** The plan every trial has, so a new company can try every module. */
export const TRIAL_PLAN_KEY = 'pro';

export const CYCLE_MONTHS: Record<BillingCycle, number> = {
  monthly: 1,
  quarterly: 3,
  semiannual: 6,
  annual: 12,
};

/** Months charged for each cycle: paying yearly gets two months free. */
export const CHARGED_MONTHS: Record<BillingCycle, number> = {
  monthly: 1,
  quarterly: 3,
  semiannual: 6,
  annual: 10,
};

export const CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  semiannual: 'Every six months',
  annual: 'Yearly',
};

export function addBillingCycle(start: Date, cycle: BillingCycle): Date {
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + CYCLE_MONTHS[cycle]);
  return end;
}

/** When the company next has to pay: the trial's end, or the period's. */
export function dueDate(sub: SubscriptionDates): Date | null {
  const at = sub.status === 'trialing' ? sub.trialEndsAt : sub.currentPeriodEnd;
  return at ? new Date(at) : null;
}

/**
 * Whether the company can use CentaHR normally. A trial ends on its last
 * day, with no grace: there's no payment to catch up on. A paid period gets
 * a grace window after it ends. Without a subscription row, a company keeps
 * working, so missing data never locks anyone out.
 */
export function isSubscriptionUsable(
  sub: SubscriptionDates | null | undefined,
  now = new Date(),
): boolean {
  if (!sub) return true;
  if (sub.status === 'cancelled') return false;
  if (sub.status === 'trialing') {
    return !sub.trialEndsAt || new Date(sub.trialEndsAt) > now;
  }
  if (!sub.currentPeriodEnd) return sub.status === 'active';
  return (
    now.getTime() <=
    new Date(sub.currentPeriodEnd).getTime() + GRACE_DAYS * DAY_MS
  );
}

/** Whole days until the due date: 1 on its last day, 0 or less once passed. */
export function daysUntilDue(sub: SubscriptionDates, now = new Date()) {
  const due = dueDate(sub);
  return due ? Math.ceil((due.getTime() - now.getTime()) / DAY_MS) : null;
}

/**
 * Which notice is due now: the closest of 7, 3 and 1 days before that the
 * date has reached, or 0 once it has passed (until the grace period ends).
 * Null when it's too early, or too late, for any.
 */
export function noticeStage(sub: SubscriptionDates, now = new Date()) {
  const days = daysUntilDue(sub, now);
  if (days === null || days < -GRACE_DAYS) return null;
  if (days <= 0) return 0;
  const reached = NOTICE_DAYS.filter((d) => days <= d);
  return reached.length ? Math.min(...reached) : null;
}

/**
 * Whether a renewal notice should go out now. Each of the 7, 3 and 1 day
 * notices goes once per due date; a missed one isn't sent late, the next
 * one is. After the due date, one notice goes only if none was sent.
 *
 * A company whose card we charge gets one notice, before we charge it.
 */
export function shouldSendRenewalNotice(
  sub: SubscriptionDates &
    Pick<CompanySubscription, 'renewalNoticeFor' | 'renewalNoticeStage'>,
  now = new Date(),
  autoPay = false,
): boolean {
  if (sub.status === 'cancelled') return false;
  const stage = noticeStage(sub, now);
  const due = dueDate(sub);
  if (stage === null || !due) return false;
  const sentForThisDue =
    !!sub.renewalNoticeFor &&
    new Date(sub.renewalNoticeFor).getTime() === due.getTime();
  if (autoPay) return !sentForThisDue && stage > 0;
  if (!sentForThisDue) return true;
  if (stage === 0) return false;
  return sub.renewalNoticeStage == null || stage < sub.renewalNoticeStage;
}

/**
 * When the period a payment buys starts. During a trial it's the day the
 * trial ends, so paying early never costs any free days. Paying before a
 * period ends, or in the days of grace after it, carries on from its end.
 * Later than that, the account has been read-only, so it starts today.
 */
export function nextPeriod(
  sub: SubscriptionDates,
  cycle: BillingCycle,
  now = new Date(),
): { start: Date; end: Date } {
  const due = dueDate(sub);
  const from =
    due && sub.status !== 'cancelled'
      ? due.getTime() + (sub.status === 'trialing' ? 0 : GRACE_DAYS * DAY_MS)
      : 0;
  const start = due && from > now.getTime() ? due : now;
  return { start, end: addBillingCycle(start, cycle) };
}

type PlanPrice = Pick<
  SubscriptionPlan,
  'pricePerEmployeeNGN' | 'minimumMonthlyNGN'
>;

/**
 * A month on the plan: its price for each active employee, or its minimum
 * when that's higher. Null when the plan is priced by agreement.
 */
export function monthlyPrice(plan: PlanPrice, activeEmployees: number) {
  if (plan.pricePerEmployeeNGN == null) return null;
  return Math.max(
    plan.pricePerEmployeeNGN * Math.max(0, activeEmployees),
    plan.minimumMonthlyNGN ?? 0,
  );
}

/**
 * What one billing cycle costs: an agreed amount if there is one, otherwise
 * the plan's monthly price times the months charged for the cycle.
 */
export function amountDue(
  sub: Pick<CompanySubscription, 'amountNGN' | 'billingCycle'>,
  plan: PlanPrice,
  activeEmployees: number,
) {
  if (sub.amountNGN != null) return sub.amountNGN;
  const month = monthlyPrice(plan, activeEmployees);
  return month == null ? null : month * CHARGED_MONTHS[sub.billingCycle];
}
