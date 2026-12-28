import {
  PLATFORM_BRAND,
  esc,
  mailto,
  renderEmail,
  strong,
  type EmailBlock,
  type Maybe,
} from '../email/email-layout';

type BankAccount = {
  bankName: string;
  accountName: string;
  accountNumber: string;
};

/** How the company will pay. */
export type WayToPay =
  /** We charge its saved card on the due date. */
  | { by: 'card'; card: string }
  /** It transfers to its own account number, which confirms itself. */
  | { by: 'their account'; bank: BankAccount }
  /** It chooses on the billing page. */
  | { by: 'online' }
  /** It transfers to our account, and we confirm it by hand. */
  | { by: 'our account'; bank: BankAccount };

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
  pay: WayToPay;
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

/** What to do about it, in the inbox list and in the email. */
function howToPay(p: SubscriptionRenewalHtmlProps): {
  preheader: string;
  blocks: Maybe<EmailBlock>[];
} {
  const { pay } = p;
  const account = (bank: BankAccount, narration?: string): EmailBlock => ({
    type: 'facts',
    rows: [
      { label: 'Bank', value: esc(bank.bankName) },
      { label: 'Account name', value: esc(bank.accountName) },
      {
        label: 'Account number',
        value: esc(bank.accountNumber),
        strong: true,
      },
      narration && { label: 'Narration', value: esc(narration) },
    ],
  });

  switch (pay.by) {
    case 'card':
      return {
        preheader: `We’ll charge ${pay.card} on ${p.dueOn}. Nothing for you to do.`,
        blocks: [
          {
            type: 'text',
            html: `We’ll charge ${strong(pay.card)} for you that day, so there’s nothing for you to do. To pay another way, or turn this off, go to billing before then.`,
          },
        ],
      };
    case 'their account':
      return {
        preheader: `Transfer it to your own account number by ${p.dueOn}.`,
        blocks: [
          { type: 'heading', text: 'Pay by bank transfer' },
          {
            type: 'text',
            html: 'This account number is yours alone, so there’s no receipt to send us. Your plan carries on as soon as the money lands. You can also pay by card from the billing page.',
          },
          account(pay.bank),
        ],
      };
    case 'online':
      return {
        preheader: p.trial
          ? `Choose a plan by ${p.dueOn} to keep using CentaHR.`
          : `Pay by card or bank transfer by ${p.dueOn}.`,
        blocks: [
          {
            type: 'text',
            html: p.trial
              ? 'Choose a plan to carry on, and pay by card or bank transfer. If you pay early, you keep the free days you have left.'
              : 'Pay by card or bank transfer from the billing page. It takes a minute.',
          },
        ],
      };
    case 'our account':
      return {
        preheader: `Pay by bank transfer by ${p.dueOn} to keep using CentaHR.`,
        blocks: [
          { type: 'heading', text: 'Pay by bank transfer' },
          {
            type: 'text',
            html: `Use your company name as the narration${
              p.amount
                ? ''
                : ', and reply to this email if you need the amount confirmed'
            }.`,
          },
          account(pay.bank, p.companyName),
          {
            type: 'text',
            html: "Then reply to this email with your receipt or transfer reference, and we'll confirm it.",
          },
        ],
      };
  }
}

/**
 * The subscription is due, and here's how it gets paid. Sent before the due date to the company's billing email, or its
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

  const { preheader, blocks } = howToPay(p);
  const choosing = p.trial && p.pay.by === 'online';

  return renderEmail({
    brand: PLATFORM_BRAND,
    title: p.trial
      ? 'Your CentaHR trial is ending'
      : 'Your CentaHR subscription is due',
    preheader,
    eyebrow: p.companyName,
    headline: p.trial ? 'Your trial is ending' : 'Your subscription is due',
    intro: what,
    blocks: [
      !choosing && {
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
      ...blocks,
      p.pay.by !== 'card' && {
        type: 'callout',
        tone: 'warning',
        html: p.trial
          ? `After ${esc(p.dueOn)}, the account becomes read-only until you're on a plan. Your data stays, but nobody can make changes.`
          : `If it isn't paid by ${esc(p.dueOn)}, the account becomes read-only after a short grace period. Your data stays, but nobody can make changes until it's paid.`,
      },
      p.billingUrl && {
        type: 'button',
        label: choosing
          ? 'Choose a plan'
          : p.pay.by === 'online'
            ? 'Pay now'
            : 'View billing',
        href: choosing ? `${p.billingUrl}/plans` : p.billingUrl,
        showLink: true,
      },
    ],
    footerNote: p.isBillingEmail
      ? `You're getting this because this address is the billing email for ${esc(p.companyName)} on CentaHR. To change it, update the billing details in your company settings, or write to ${mailto(p.replyTo)}.`
      : `You're getting this because ${esc(p.companyName)} has no billing email on CentaHR yet. To send these to someone else, add one under Settings, Billing, or write to ${mailto(p.replyTo)}.`,
  });
};
