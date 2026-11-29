import { companyBrand, esc, renderEmail, strong } from '../email/email-layout';

export interface OfferHtmlProps {
  name: string;
  jobTitle: string;
  companyName: string;
  offerLink: string;
  /** The company's logo; without one, its name heads the email. */
  companyLogo?: string;
}

/** To a candidate, from the company: its logo or name, not CentaHR's. */
export const offerHtml = ({
  name,
  jobTitle,
  companyName,
  offerLink,
  companyLogo,
}: OfferHtmlProps): string =>
  renderEmail({
    brand: companyBrand(companyName, companyLogo),
    title: 'Your job offer',
    preheader: `Your job offer for ${jobTitle} at ${companyName}.`,
    headline: `Your offer for ${jobTitle}`,
    intro: `Hi ${esc(name)}, congratulations! ${strong(companyName)} would like to offer you the role of ${strong(jobTitle)}.`,
    blocks: [
      {
        type: 'text',
        html: 'Read the full offer and respond using the button below.',
      },
      {
        type: 'button',
        label: 'View your offer',
        href: offerLink,
        showLink: true,
      },
    ],
    footerNote: `Questions about this offer? Contact the hiring team at ${esc(companyName)}.`,
  });
