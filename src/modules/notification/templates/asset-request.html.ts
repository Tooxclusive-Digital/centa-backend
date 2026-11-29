import { PLATFORM_BRAND, esc, renderEmail } from '../email/email-layout';
import { requestHeadline, sentenceCase } from './_request-wording';

export interface AssetRequestHtmlProps {
  employeeName: string;
  companyName: string;
  statusTitle: string;
  statusMessage: string;
  assetType: string;
  purpose: string;
  urgency: string;
  notes?: string;
  rejectionReason?: string;
  remarks?: string;
  actionUrl?: string;
  actionText?: string;
  /** Kept for callers; the layout carries the CentaHR logo. */
  logoUrl?: string;
}

export const assetRequestHtml = ({
  employeeName,
  companyName,
  statusTitle,
  statusMessage,
  assetType,
  purpose,
  urgency,
  notes,
  rejectionReason,
  remarks,
  actionUrl,
  actionText = 'View request',
}: AssetRequestHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Asset request update',
    preheader: `Asset request ${statusTitle.toLowerCase()} for ${employeeName} (${assetType})`,
    eyebrow: companyName,
    headline: requestHeadline('Asset', statusTitle),
    intro: `Hello ${esc(employeeName)}, ${esc(statusMessage)}`,
    blocks: [
      {
        type: 'facts',
        rows: [
          { label: 'Employee', value: esc(employeeName) },
          { label: 'Asset', value: esc(assetType) },
          { label: 'Purpose', value: esc(purpose) },
          { label: 'Urgency', value: esc(urgency) },
          notes && { label: 'Notes', value: esc(notes) },
          remarks && { label: 'Remarks', value: esc(remarks) },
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
