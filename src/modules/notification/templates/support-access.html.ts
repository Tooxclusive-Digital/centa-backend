import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface SupportAccessConsentProps {
  firstName: string;
  companyName: string;
  /** Who in CentaHR support is asking. */
  operatorName: string;
  reason: string;
  /** The review page, where they approve or decline. */
  reviewUrl: string;
}

export const supportAccessConsentSubject = (p: { companyName: string }) =>
  `CentaHR support is asking to work in ${p.companyName}'s account`;

/** To the company's HR manager (or super admin): support asks to work in the account. */
export const supportAccessConsentHtml = (p: SupportAccessConsentProps) =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Support access request',
    preheader: supportAccessConsentSubject(p),
    eyebrow: p.companyName,
    headline: 'Can our support team work in your account?',
    intro: `Hi ${esc(p.firstName)}, ${strong(p.operatorName)} from CentaHR support is asking to work in ${strong(p.companyName)}'s account. Here's what they'll do:`,
    blocks: [
      { type: 'quote', html: esc(p.reason) },
      {
        type: 'list',
        items: [
          "They'll work as you, so they see what you see, for up to 3 days.",
          'Everything they change is recorded in your audit log.',
          'You and your HR team can end it at any time from the banner in CentaHR.',
        ],
      },
      {
        type: 'button',
        label: 'Review the request',
        href: p.reviewUrl,
        showLink: true,
      },
    ],
    footerNote:
      "Nothing happens until you approve. If you didn't expect this, decline it, or ignore this email and the request lapses in 7 days.",
  });

export interface SupportAccessDecisionProps {
  operatorName: string;
  companyName: string;
  reason: string;
  approved: boolean;
  /** When the session window ends, formatted. */
  until?: string;
}

export const supportAccessDecisionSubject = (p: SupportAccessDecisionProps) =>
  p.approved
    ? `${p.companyName} approved support access`
    : `${p.companyName} declined support access`;

/** To the support operator: what the company decided. */
export const supportAccessDecisionHtml = (p: SupportAccessDecisionProps) =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: supportAccessDecisionSubject(p),
    preheader: supportAccessDecisionSubject(p),
    eyebrow: p.companyName,
    headline: p.approved ? 'Access approved' : 'Access declined',
    intro: p.approved
      ? `Hi ${esc(p.operatorName)}, ${strong(p.companyName)} approved your request${p.until ? `. You can work in their account until ${strong(p.until)}` : ''}. Start a session from Support access in the CentaHR support app.`
      : `Hi ${esc(p.operatorName)}, ${strong(p.companyName)} declined your request. Talk to them before asking again.`,
    blocks: [{ type: 'quote', html: esc(p.reason) }],
  });
