import { layout, button, linkFallback, esc, theme } from './_layout';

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
  layout({
    title: 'Invitation',
    preheader: signInOnly
      ? `Your role at ${companyName} on CentaHR is now ${role}.`
      : `You've been invited to join ${companyName} as ${role} on CentaHR.`,
    heading: signInOnly ? 'Your role has changed' : 'You have been invited',
    subheading: `Hi <strong style="color: ${theme.text}">${esc(name)}</strong>,`,
    logoAlt: companyName,
    body: signInOnly
      ? `<p style="margin: 0 0 14px 0">
                  Your role at <strong>${esc(companyName)}</strong> on CentaHR
                  is now <strong>${esc(role)}</strong>.
                </p>

                <p style="margin: 0">
                  Sign in with your usual email and password to get started.
                </p>`
      : `<p style="margin: 0 0 14px 0">
                  You've been invited to join <strong>${esc(companyName)}</strong>
                  on CentaHR as <strong>${esc(role)}</strong>.
                </p>

                <p style="margin: 0">
                  Accept the invitation below to set up your account and get
                  started.
                </p>`,
    cta: `${button(verifyLink, signInOnly ? 'Sign in' : 'Accept Invitation')}
                ${linkFallback(verifyLink)}`,
    footer: `<p style="margin: 0 0 16px 0">
                  If you have any questions, feel free to reach out to your HR or
                  company administrator.
                </p>

                <p style="margin: 0">
                  Best regards,<br />
                  <strong>${esc(companyName)}</strong><br />
                  HR &amp; Payroll Team
                </p>`,
  });
