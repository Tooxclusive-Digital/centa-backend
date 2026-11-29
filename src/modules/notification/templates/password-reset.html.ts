import { PLATFORM_BRAND, esc, renderEmail } from '../email/email-layout';

export interface PasswordResetHtmlProps {
  name: string;
  verifyLink: string;
}

export const passwordResetHtml = ({
  name,
  verifyLink,
}: PasswordResetHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Reset your password',
    preheader: 'Reset your CentaHR password.',
    headline: 'Reset your password',
    intro: `Hi ${esc(name)}, we got a request to reset the password for your CentaHR account.`,
    blocks: [
      {
        type: 'button',
        label: 'Reset password',
        href: verifyLink,
        showLink: true,
      },
      {
        type: 'note',
        html: "If you didn't ask for this, ignore this email and your password stays as it is. The link stops working after a short time.",
      },
    ],
  });
