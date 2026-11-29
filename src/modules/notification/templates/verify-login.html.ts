import { PLATFORM_BRAND, renderEmail } from '../email/email-layout';

export interface VerifyLoginHtmlProps {
  verificationCode: string;
}

/** The code is good for 10 minutes (login-verification.service). */
export const verifyLoginHtml = ({
  verificationCode,
}: VerifyLoginHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Your sign-in code',
    preheader: `${verificationCode} is your CentaHR sign-in code.`,
    headline: 'Your sign-in code',
    intro: 'Enter this code to finish signing in to CentaHR.',
    blocks: [
      { type: 'code', value: verificationCode },
      {
        type: 'note',
        html: 'It works for 10 minutes. Never share it with anyone, including CentaHR staff.',
      },
    ],
    footerNote:
      "Didn't try to sign in? Ignore this email, and consider changing your password.",
  });
