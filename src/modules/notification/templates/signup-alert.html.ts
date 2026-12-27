import {
  PLATFORM_BRAND,
  esc,
  mailto,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface SignupAlertProps {
  companyName: string;
  domain: string;
  country: string;
  /** The person who signed up. */
  name: string;
  email: string;
  /** Which ad or link brought them, e.g. "Google ad". */
  source?: string;
  campaign?: string;
  /** The first page they opened, e.g. "/pricing". */
  page?: string;
  /** When, already formatted in Lagos time. */
  when: string;
  /** The platform admin, when ADMIN_URL is set. */
  adminUrl?: string;
}

export const signupAlertSubject = (p: Pick<SignupAlertProps, 'companyName'>) =>
  `New sign-up: ${p.companyName}`;

/** To CentaHR: a company has just signed up. */
export const signupAlertHtml = (p: SignupAlertProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'New sign-up',
    preheader: `${p.name} signed up ${p.companyName} on CentaHR.`,
    headline: `${p.companyName} signed up`,
    intro: `${strong(p.name)} has just created a CentaHR account. They still need to confirm their email address before they can sign in.`,
    blocks: [
      {
        type: 'facts',
        rows: [
          { label: 'Company', value: esc(p.companyName), strong: true },
          { label: 'Domain', value: esc(p.domain) },
          { label: 'Country', value: esc(p.country) },
          { label: 'Signed up by', value: esc(p.name) },
          { label: 'Email', value: mailto(p.email) },
          p.source && { label: 'Came from', value: esc(p.source) },
          p.campaign && { label: 'Campaign', value: esc(p.campaign) },
          p.page && { label: 'First page', value: esc(p.page) },
          { label: 'When', value: esc(p.when) },
        ],
      },
      p.adminUrl && {
        type: 'button',
        label: 'Open the admin',
        href: p.adminUrl,
      },
    ],
    footerNote:
      'You get this because your address is set as NOTIFY_EMAIL_TO for CentaHR.',
  });
