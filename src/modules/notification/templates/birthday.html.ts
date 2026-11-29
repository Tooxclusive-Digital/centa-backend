import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

// ---------------------------------------------------------------------------
// To the birthday person
// ---------------------------------------------------------------------------

export interface BirthdayHtmlProps {
  firstName: string;
  companyName: string;
}

export const birthdayHtml = ({
  firstName,
  companyName,
}: BirthdayHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Happy birthday',
    preheader: `Happy birthday, ${firstName}! Everyone at ${companyName} is celebrating you today.`,
    eyebrow: companyName,
    headline: `Happy birthday, ${firstName}! 🎂`,
    intro: `Everyone at ${strong(companyName)} wishes you a very happy birthday.`,
    blocks: [
      {
        type: 'text',
        html: 'Thank you for everything you bring to the team. We hope you have a wonderful day.',
      },
      { type: 'highlight', value: '🎉 🎂 🎈' },
    ],
  });

// ---------------------------------------------------------------------------
// To colleagues
// ---------------------------------------------------------------------------

export interface BirthdayTeamHtmlProps {
  /** Recipient's first name. */
  firstName: string;
  /** Whose birthday it is. */
  celebrantName: string;
  celebrantDepartment?: string | null;
  companyName: string;
}

export const birthdayTeamHtml = ({
  firstName,
  celebrantName,
  celebrantDepartment,
  companyName,
}: BirthdayTeamHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Team birthday',
    preheader: `It's ${celebrantName}'s birthday today.`,
    eyebrow: companyName,
    headline: `It's ${celebrantName}'s birthday 🎂`,
    intro: `Hi ${esc(firstName)}, ${strong(celebrantName)}${
      celebrantDepartment ? ` from ${esc(celebrantDepartment)}` : ''
    } is celebrating a birthday today.`,
    blocks: [
      { type: 'text', html: 'Take a moment to send them your best wishes.' },
    ],
  });
