import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface AssessmentReminderHtmlProps {
  firstName: string;
  employeeName: string;
  reviewerName?: string;
  cycleName: string;
  dueDate?: string;
  companyName: string;
  url: string;
}

export const assessmentReminderHtml = ({
  firstName,
  employeeName,
  reviewerName,
  cycleName,
  dueDate,
  companyName,
  url,
}: AssessmentReminderHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Performance review',
    preheader: `Reminder: ${cycleName} performance review${dueDate ? ` due ${dueDate}` : ''}.`,
    eyebrow: companyName,
    headline: 'A performance review is waiting',
    intro: `Hi ${esc(firstName)}, there's a performance review to finish in the ${strong(cycleName)} cycle.`,
    blocks: [
      {
        type: 'facts',
        rows: [
          { label: 'Cycle', value: esc(cycleName) },
          { label: 'Employee', value: esc(employeeName) },
          reviewerName && { label: 'Reviewer', value: esc(reviewerName) },
          dueDate && { label: 'Due', value: esc(dueDate), strong: true },
        ],
      },
      { type: 'button', label: 'Complete review', href: url },
    ],
    footerNote: 'Questions? Ask your HR team or company administrator.',
  });
