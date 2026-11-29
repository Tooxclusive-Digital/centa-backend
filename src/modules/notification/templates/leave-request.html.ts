import { PLATFORM_BRAND, esc, renderEmail } from '../email/email-layout';
import { requestHeadline, sentenceCase } from './_request-wording';

export interface LeaveRequestHtmlProps {
  employeeName: string;
  companyName: string;
  statusTitle: string;
  statusMessage: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: string;
  rejectionReason?: string;
  actionUrl?: string;
  actionText?: string;
  /** Kept for callers; the layout carries the CentaHR logo. */
  logoUrl?: string;
}

export const leaveRequestHtml = ({
  employeeName,
  companyName,
  statusTitle,
  statusMessage,
  leaveType,
  startDate,
  endDate,
  totalDays,
  rejectionReason,
  actionUrl,
  actionText = 'View request',
}: LeaveRequestHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Leave request update',
    preheader: `Leave request ${statusTitle.toLowerCase()} for ${employeeName} (${startDate} – ${endDate})`,
    eyebrow: companyName,
    headline: requestHeadline('Leave', statusTitle),
    intro: `Hello ${esc(employeeName)}, ${esc(statusMessage)}`,
    blocks: [
      {
        type: 'facts',
        rows: [
          { label: 'Employee', value: esc(employeeName) },
          { label: 'Leave type', value: esc(leaveType) },
          { label: 'Dates', value: `${esc(startDate)} – ${esc(endDate)}` },
          { label: 'Days', value: esc(totalDays), strong: true },
        ],
      },
      rejectionReason && {
        type: 'callout',
        tone: 'critical',
        title: 'Reason',
        html: esc(rejectionReason),
      },
      actionUrl && {
        type: 'button',
        label: sentenceCase(actionText),
        href: actionUrl,
      },
    ],
    footerNote: 'Questions? Ask your HR team or company administrator.',
  });
