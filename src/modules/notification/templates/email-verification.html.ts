import { PLATFORM_BRAND, esc, renderEmail } from '../email/email-layout';

/** The verification page. */
const VERIFY_URL = 'https://app.centahr.com/auth/verify-email';

export interface EmailVerificationHtmlProps {
  verificationCode: string;
  /** Sent at sign-up, so it greets the company, not a person. */
  companyName?: string;
}

export const emailVerificationHtml = ({
  verificationCode,
  companyName,
}: EmailVerificationHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Verify your email',
    preheader: `${verificationCode} is your code to finish setting up CentaHR.`,
    headline: 'Verify your email',
    intro: `${companyName ? `Hello ${esc(companyName)}, thanks` : 'Thanks'} for signing up for CentaHR. Enter this code on the verification page to finish setting up your account.`,
    blocks: [
      { type: 'code', value: verificationCode },
      {
        type: 'button',
        label: 'Open the verification page',
        href: VERIFY_URL,
        showLink: true,
      },
    ],
    footerNote: "Didn't sign up for CentaHR? Ignore this email.",
  });
