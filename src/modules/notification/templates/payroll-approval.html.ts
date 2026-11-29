import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface PayrollApprovalHtmlProps {
  name: string;
  month: string;
  companyName: string;
  url: string;
}

export const payrollApprovalHtml = ({
  name,
  month,
  companyName,
  url,
}: PayrollApprovalHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Payroll approval',
    preheader: `Payroll for ${month} is waiting for your approval.`,
    eyebrow: companyName,
    headline: `Approve payroll for ${month}`,
    intro: `Hi ${esc(name)}, payroll for ${strong(month)} at ${strong(companyName)} is ready and waiting for your approval.`,
    blocks: [
      {
        type: 'text',
        html: 'Review the run and approve it so everyone is paid on time.',
      },
      {
        type: 'button',
        label: 'Review and approve',
        href: url,
        showLink: true,
      },
    ],
    footerNote: 'Not expecting this? Contact your company administrator.',
  });
