import {
  PLATFORM_BRAND,
  esc,
  link,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface NewsletterHtmlProps {
  firstName: string;
  companyName?: string;
  ctaUrl: string;
  /** Per-recipient unsubscribe link, so marketing mail stays compliant. */
  unsubscribeUrl?: string;
}

export const newsletterHtml = ({
  firstName,
  companyName,
  ctaUrl,
  unsubscribeUrl,
}: NewsletterHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'CentaHR newsletter',
    preheader: 'Cut HR admin by 40% with CentaHR.',
    headline: 'Cut HR admin by 40%',
    intro: `Hi ${esc(firstName)}, HR teams${companyName ? ` like yours at ${strong(companyName)}` : ''} lose hours every week to onboarding paperwork, leave approvals and payroll prep.`,
    blocks: [
      {
        type: 'text',
        html: 'CentaHR takes on the repetitive work, so your team can spend its time on people:',
      },
      {
        type: 'list',
        items: [
          'Onboarding and document collection, done for you',
          'Leave and asset requests people make themselves',
          'Payroll with approvals built in',
          'Performance reviews that run on schedule',
        ],
      },
      { type: 'button', label: 'Explore CentaHR', href: ctaUrl },
    ],
    footerNote: `You're getting this because you signed up for updates from CentaHR.${
      unsubscribeUrl ? ` ${link('Unsubscribe', unsubscribeUrl)}.` : ''
    }`,
  });
