import {
  PLATFORM_BRAND,
  esc,
  mailto,
  renderEmail,
  strong,
} from '../email/email-layout';

const naira = (amount: number) =>
  `${amount < 0 ? '−' : ''}₦${Math.abs(amount).toLocaleString('en-NG')}`;

export interface BillingReceiptProps {
  companyName: string;
  planName: string;
  receiptNumber: string;
  lines: { label: string; note: string | null; amount: number }[];
  amountNGN: number;
  /** "Visa ending 4081", "Bank transfer". */
  paidWith: string;
  /** Dates, already formatted. */
  paidOn: string;
  paidTo: string | null;
  billingUrl: string;
  replyTo: string;
}

/** Sent as soon as a payment is in, whichever way it was paid. */
export const billingReceiptHtml = (p: BillingReceiptProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: `Your CentaHR receipt ${p.receiptNumber}`,
    preheader: `${naira(p.amountNGN)} paid for ${p.planName}. Nothing else to do.`,
    eyebrow: p.companyName,
    headline: 'Thank you, that’s paid',
    intro: `We’ve received ${strong(naira(p.amountNGN))} for the CentaHR ${strong(p.planName)} plan${
      p.paidTo ? `. You’re paid up to ${strong(p.paidTo)}` : ''
    }.`,
    blocks: [
      {
        type: 'facts',
        rows: [
          ...p.lines.map((line) => ({
            label: line.label,
            value: esc(naira(line.amount)),
          })),
          { label: 'Total paid', value: esc(naira(p.amountNGN)), strong: true },
          { label: 'Paid with', value: esc(p.paidWith) },
          { label: 'Date', value: esc(p.paidOn) },
          { label: 'Receipt', value: esc(p.receiptNumber) },
        ],
      },
      {
        type: 'button',
        label: 'See payments and receipts',
        href: p.billingUrl,
        showLink: true,
      },
    ],
    footerNote: `You’re getting this because receipts for ${esc(p.companyName)} come to this address. To change it, edit the billing details in CentaHR, or write to ${mailto(p.replyTo)}.`,
  });

export interface CardDeclinedProps {
  contactName: string | null;
  companyName: string;
  planName: string;
  amountNGN: number;
  /** "Visa ending 4081". */
  card: string;
  /** When we try the card again, or null after the last try. */
  nextTryOn: string | null;
  /** The last day anything can be changed without paying. */
  lastDay: string;
  billingUrl: string;
  replyTo: string;
}

/** Sent each time the saved card is turned down on or after the due date. */
export const cardDeclinedHtml = (p: CardDeclinedProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Your CentaHR payment didn’t go through',
    preheader: p.nextTryOn
      ? `We’ll try the card again on ${p.nextTryOn}.`
      : `Pay by ${p.lastDay} to keep everything working.`,
    eyebrow: p.companyName,
    headline: 'Your payment didn’t go through',
    intro: `${p.contactName ? `Hi ${esc(p.contactName)}, the` : 'The'} bank turned down ${strong(p.card)} for ${strong(naira(p.amountNGN))}, the CentaHR ${esc(p.planName)} plan for ${strong(p.companyName)}.`,
    blocks: [
      {
        type: 'text',
        html: p.nextTryOn
          ? `We’ll try the card again on ${strong(p.nextTryOn)}. If there’s enough money in the account by then, there’s nothing for you to do.`
          : 'We won’t try this card again. You can pay with another card or by bank transfer.',
      },
      {
        type: 'text',
        html: `Everything still works until ${strong(p.lastDay)}. After that, everyone can still see their records, but nothing can be changed until it’s paid. Paying late doesn’t cost extra.`,
      },
      {
        type: 'button',
        label: 'Pay now',
        href: p.billingUrl,
        showLink: true,
      },
    ],
    footerNote: `You’re getting this because this address gets the billing emails for ${esc(p.companyName)} on CentaHR. To change it, edit the billing details, or write to ${mailto(p.replyTo)}.`,
  });
