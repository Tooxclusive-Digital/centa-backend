import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface AnnouncementHtmlProps {
  firstName: string;
  title: string;
  /** Admin-written plain text: escaped, with its line breaks kept. */
  body: string;
  publishedAt?: string;
  expiresAt?: string;
  companyName: string;
  url: string;
}

export const announcementHtml = ({
  firstName,
  title,
  body,
  publishedAt,
  expiresAt,
  companyName,
  url,
}: AnnouncementHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Announcement',
    preheader: `${companyName}: ${title}`,
    eyebrow: companyName,
    headline: title,
    intro: `Hi ${esc(firstName)}, ${strong(companyName)} posted a new announcement.`,
    blocks: [
      { type: 'quote', html: esc(body) },
      (publishedAt || expiresAt) && {
        type: 'facts',
        rows: [
          publishedAt && { label: 'Posted', value: esc(publishedAt) },
          expiresAt && { label: 'Until', value: esc(expiresAt) },
        ],
      },
      { type: 'button', label: 'View announcement', href: url },
    ],
    footerNote: 'Questions? Ask your HR team or company administrator.',
  });
