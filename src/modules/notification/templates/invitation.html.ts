import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface InvitationHtmlProps {
  name: string;
  companyName: string;
  role: string;
  verifyLink: string;
  /** They already have an account, so the link signs them in. */
  signInOnly?: boolean;
}

export const invitationHtml = ({
  name,
  companyName,
  role,
  verifyLink,
  signInOnly = false,
}: InvitationHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: signInOnly ? 'Your role has changed' : 'Invitation',
    preheader: signInOnly
      ? `Your role at ${companyName} on CentaHR is now ${role}.`
      : `You've been invited to join ${companyName} as ${role} on CentaHR.`,
    eyebrow: companyName,
    headline: signInOnly
      ? 'Your role has changed'
      : `Join ${companyName} on CentaHR`,
    intro: signInOnly
      ? `Hi ${esc(name)}, your role at ${strong(companyName)} is now ${strong(role)}. Sign in with your usual email and password to see what's new.`
      : `Hi ${esc(name)}, you've been invited to join ${strong(companyName)} on CentaHR as ${strong(role)}. Accept the invitation to set up your account.`,
    blocks: [
      {
        type: 'button',
        label: signInOnly ? 'Sign in' : 'Accept invitation',
        href: verifyLink,
        showLink: true,
      },
    ],
    footerNote: 'Questions? Ask your HR team or company administrator.',
  });
