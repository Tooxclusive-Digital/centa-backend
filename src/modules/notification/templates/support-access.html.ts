import { button, esc, layout, linkFallback, panel, theme } from './_layout';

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
  layout({
    title: 'Support access request',
    preheader: supportAccessConsentSubject(p),
    heading: 'Can our support team work in your account?',
    subheading: `<span style="color: ${theme.text}">Hi ${esc(p.firstName)},</span>`,
    body: `<p style="margin: 0 0 14px 0"><strong>${esc(p.operatorName)}</strong> from CentaHR support is asking to work in ${esc(p.companyName)}'s account. Here's what they'll do:</p>
                ${panel(`<tr><td style="padding: 4px 0; color: ${theme.text}; white-space: pre-wrap">${esc(p.reason)}</td></tr>`)}
                <ul style="margin: 16px 0 0 0; padding-left: 20px">
                  <li style="margin: 0 0 6px 0">They'll work as you, so they see what you see, for up to 3 days.</li>
                  <li style="margin: 0 0 6px 0">Everything they change is recorded in your audit log.</li>
                  <li style="margin: 0">You and your HR team can end it at any time from the banner in CentaHR.</li>
                </ul>`,
    cta: `${button(p.reviewUrl, 'Review the request')}
                ${linkFallback(p.reviewUrl)}`,
    footer: `<p style="margin: 0">Nothing happens until you approve. If you didn't expect this, decline it, or ignore this email and the request lapses in 7 days.</p>`,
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
  layout({
    title: supportAccessDecisionSubject(p),
    preheader: supportAccessDecisionSubject(p),
    heading: p.approved ? 'Access approved' : 'Access declined',
    subheading: `<span style="color: ${theme.text}">Hi ${esc(p.operatorName)},</span>`,
    body: `<p style="margin: 0 0 14px 0">${
      p.approved
        ? `${esc(p.companyName)} approved your request${p.until ? `. You can work in their account until ${esc(p.until)}` : ''}. Start a session from Support access in the CentaHR support app.`
        : `${esc(p.companyName)} declined your request. Talk to them before asking again.`
    }</p>
                ${panel(`<tr><td style="padding: 4px 0; color: ${theme.text}; white-space: pre-wrap">${esc(p.reason)}</td></tr>`)}`,
  });
