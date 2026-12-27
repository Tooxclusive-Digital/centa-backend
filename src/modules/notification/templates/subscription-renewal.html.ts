import {
  PLATFORM_BRAND,
  esc,
  mailto,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface SubscriptionRenewalHtmlProps {
  contactName: string | null;
  companyName: string;
  planName: string;
  /** "Yearly", "Monthly" and so on. */
  cycleLabel: string;
  /** What's due, already formatted, or null when no price is agreed yet. */
  amount: string | null;
  /** How the amount was worked out, such as "40 active employees at ₦1,500 each a month". */
  amountBasis?: string | null;
  /** The due date, already formatted. */
  dueOn: string;
  /** Whole days until it's due: 1 on the day before, 0 or less once passed. */
  daysLeft: number;
  /** True when it's the trial ending rather than a paid period. */
  trial: boolean;
  bank: { bankName: string; accountName: string; accountNumber: string };
  /** The dashboard's billing page, if we have its address. */
  billingUrl?: string;
  /** False when it went to the main contact or an admin instead. */
  isBillingEmail: boolean;
  replyTo: string;
}

/** "in 3 days", "tomorrow", "today", or "on …, and is now overdue". */
export function whenDue(daysLeft: number, dueOn: string): string {
  if (daysLeft > 1) return `in ${daysLeft} days, on ${dueOn}`;
  if (daysLeft === 1) return `tomorrow, ${dueOn}`;
  if (daysLeft === 0) return `today, ${dueOn}`;
  return `on ${dueOn}, and is now overdue`;
}

/**
 * The one billing email: the subscription is due, here's how to pay by
 * transfer. Sent before the due date to the company's billing email, or its
 * main contact or an admin while there isn't one.
 */
export const subscriptionRenewalHtml = (
  p: SubscriptionRenewalHtmlProps,
): string => {
  const greeting = p.contactName ? `Hi ${esc(p.contactName)}, the` : 'The';
  const when = strong(whenDue(p.daysLeft, p.dueOn));
  const what = p.trial
    ? `${greeting} CentaHR trial for ${strong(p.companyName)} ${p.daysLeft < 0 ? 'ended' : 'ends'} ${when}.`
    : `${greeting} CentaHR ${strong(p.planName)} plan for ${strong(p.companyName)} ${p.daysLeft < 0 ? 'was due' : 'is due for renewal'} ${when}.`;

  return renderEmail({
    brand: PLATFORM_BRAND,
    title: p.trial
      ? 'Your CentaHR trial is ending'
      : 'Your CentaHR subscription is due',
    preheader: `Pay by bank transfer by ${p.dueOn} to keep using CentaHR.`,
    eyebrow: p.companyName,
    headline: p.trial ? 'Your trial is ending' : 'Your subscription is due',
    intro: what,
    blocks: [
      {
        type: 'facts',
        rows: [
          { label: 'Plan', value: esc(p.planName) },
          { label: 'Billing', value: esc(p.cycleLabel) },
          p.amount && {
            label: 'Amount due',
            value: esc(p.amount),
            strong: true,
          },
          p.amount &&
            p.amountBasis && {
              label: 'Worked out as',
              value: esc(p.amountBasis),
            },
          { label: 'Due', value: esc(p.dueOn) },
        ],
      },
      { type: 'heading', text: 'Pay by bank transfer' },
      {
        type: 'text',
        html: `Use your company name as the narration${
          p.amount
            ? ''
            : ', and reply to this email if you need the amount confirmed'
        }.`,
      },
      {
        type: 'facts',
        rows: [
          { label: 'Bank', value: esc(p.bank.bankName) },
          { label: 'Account name', value: esc(p.bank.accountName) },
          {
            label: 'Account number',
            value: esc(p.bank.accountNumber),
            strong: true,
          },
          { label: 'Narration', value: esc(p.companyName) },
        ],
      },
      {
        type: 'text',
        html: "Then reply to this email with your receipt or transfer reference, and we'll confirm it.",
      },
      {
        type: 'callout',
        tone: 'warning',
        html: `If it isn't paid by ${esc(p.dueOn)}, the account becomes read-only after a short grace period. Your data stays, but nobody can make changes until it's paid.`,
      },
      p.billingUrl && {
        type: 'button',
        label: 'View billing',
        href: p.billingUrl,
        showLink: true,
      },
    ],
    footerNote: p.isBillingEmail
      ? `You're getting this because this address is the billing email for ${esc(p.companyName)} on CentaHR. To change it, update the billing details in your company settings, or write to ${mailto(p.replyTo)}.`
      : `You're getting this because ${esc(p.companyName)} has no billing email on CentaHR yet. To send these to someone else, add one under Settings, Billing, or write to ${mailto(p.replyTo)}.`,
  });
};
