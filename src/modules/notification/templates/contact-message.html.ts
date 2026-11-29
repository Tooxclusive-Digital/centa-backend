import {
  PLATFORM_BRAND,
  esc,
  link,
  mailto,
  renderEmail,
} from '../email/email-layout';

export interface ContactMessageHtmlProps {
  name: string;
  email: string;
  message: string;
  phone?: string;
  website?: string;
}

/** To CentaHR: someone used the contact form on the website. */
export const contactMessageHtml = ({
  name,
  email,
  message,
  phone,
  website,
}: ContactMessageHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'New contact message',
    preheader: `New contact message from ${name}.`,
    headline: `Message from ${name}`,
    intro: 'Sent through the contact form on the CentaHR website.',
    blocks: [
      {
        type: 'facts',
        rows: [
          { label: 'Name', value: esc(name) },
          { label: 'Email', value: mailto(email) },
          phone && { label: 'Phone', value: esc(phone) },
          website && {
            label: 'Website',
            value: /^https?:\/\//i.test(website)
              ? link(website, website)
              : esc(website),
          },
        ],
      },
      { type: 'heading', text: 'Message' },
      { type: 'quote', html: esc(message) },
    ],
    footerNote: `Reply to ${esc(email)} to answer them.`,
  });
