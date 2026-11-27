import {
  button,
  detailRow,
  esc,
  layout,
  linkFallback,
  panel,
  theme,
} from './_layout';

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
  replyTo: string;
}

/**
 * The one billing email: the subscription is due, here's how to pay by
 * transfer. Sent to the company's billing email before the due date.
 */
/** "in 3 days", "tomorrow", "today", or "on …, and is now overdue". */
export function whenDue(daysLeft: number, dueOn: string): string {
  if (daysLeft > 1) return `in ${daysLeft} days, on ${dueOn}`;
  if (daysLeft === 1) return `tomorrow, ${dueOn}`;
  if (daysLeft === 0) return `today, ${dueOn}`;
  return `on ${dueOn}, and is now overdue`;
}

export const subscriptionRenewalHtml = (
  p: SubscriptionRenewalHtmlProps,
): string => {
  const greeting = p.contactName ? `Hi ${esc(p.contactName)},` : 'Hello,';
  const when = esc(whenDue(p.daysLeft, p.dueOn));
  const what = p.trial
    ? `The CentaHR trial for <strong>${esc(p.companyName)}</strong> ${p.daysLeft < 0 ? 'ended' : 'ends'} <strong>${when}</strong>.`
    : `The CentaHR <strong>${esc(p.planName)}</strong> plan for <strong>${esc(p.companyName)}</strong> ${p.daysLeft < 0 ? 'was due' : 'is due for renewal'} <strong>${when}</strong>.`;

  const details = [
    detailRow('Plan', p.planName),
    detailRow('Billing', p.cycleLabel),
    ...(p.amount ? [detailRow('Amount due', p.amount)] : []),
    ...(p.amount && p.amountBasis
      ? [detailRow('Worked out as', p.amountBasis)]
      : []),
    detailRow('Due', p.dueOn),
  ].join('');

  const bank = [
    detailRow('Bank', p.bank.bankName),
    detailRow('Account name', p.bank.accountName),
    detailRow('Account number', p.bank.accountNumber),
    detailRow('Narration', p.companyName),
  ].join('');

  return layout({
    title: p.trial
      ? 'Your CentaHR trial is ending'
      : 'Your CentaHR subscription is due',
    preheader: `Pay by bank transfer by ${p.dueOn} to keep using CentaHR.`,
    heading: p.trial ? 'Your trial is ending' : 'Your subscription is due',
    subheading: `<span style="color: ${theme.text}">${greeting}</span>`,
    body: `<p style="margin: 0 0 14px 0">${what}</p>
                ${panel(details)}
                <p style="margin: 20px 0 10px 0">
                  Pay by bank transfer to the account below, using your company name as the narration${
                    p.amount
                      ? ''
                      : '. Reply to this email if you need the amount confirmed'
                  }.
                </p>
                ${panel(bank)}
                <p style="margin: 20px 0 0 0">
                  Then reply to this email with your receipt or transfer reference, and we'll confirm it.
                  If it isn't paid by ${esc(p.dueOn)}, your account becomes read-only after a short grace period:
                  your data stays, but nobody can make changes until it's paid.
                </p>`,
    cta: p.billingUrl
      ? `${button(p.billingUrl, 'View billing')}
                ${linkFallback(p.billingUrl)}`
      : undefined,
    footer: `<p style="margin: 0">
                  You're getting this because this address is the billing email for ${esc(p.companyName)} on CentaHR.
                  To change it, update the billing details in your company settings, or write to ${esc(p.replyTo)}.
                </p>`,
  });
};
