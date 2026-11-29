import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface EmployeeInvitationHtmlProps {
  name: string;
  companyName: string;
  verifyLink: string;
}

export const employeeInvitationHtml = ({
  name,
  companyName,
  verifyLink,
}: EmployeeInvitationHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Activate your account',
    preheader: `You've been added to ${companyName} on CentaHR. Activate your account to get started.`,
    eyebrow: companyName,
    headline: 'Activate your account',
    intro: `Hi ${esc(name)}, you've been added to ${strong(companyName)} on CentaHR. Your account gives you secure access to:`,
    blocks: [
      {
        type: 'list',
        items: [
          'Your payslips, to view and download',
          'Your personal and employment details',
          'Your bank and tax details',
          'Leave, expenses and your company’s other tools',
        ],
      },
      {
        type: 'button',
        label: 'Activate account',
        href: verifyLink,
        showLink: true,
      },
    ],
    footerNote: 'Questions? Ask your HR team or company administrator.',
  });
