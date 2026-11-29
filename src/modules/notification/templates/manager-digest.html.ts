import { PLATFORM_BRAND, esc, renderEmail } from '../email/email-layout';

export type ManagerDigest = {
  firstName: string;
  url: string;
  approvals: number;
  overdueTasks: number;
  reviewsToStart: number;
  checklistItems: number;
  offThisWeek: string[];
  comingUp: string[];
};

const count = (label: string, value: number) =>
  value ? { label, value: String(value), strong: true } : null;

export const managerDigestHtml = (digest: ManagerDigest): string => {
  const rows = [
    count('Waiting for your approval', digest.approvals),
    count('Overdue tasks on your team', digest.overdueTasks),
    count('Reviews to start', digest.reviewsToStart),
    count('Onboarding and offboarding items', digest.checklistItems),
  ];
  const anything = rows.some(Boolean);

  return renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Your week ahead',
    preheader: 'What needs you this week, and what’s coming up for your team.',
    headline: 'Your week ahead',
    intro: `Hi ${esc(digest.firstName)}, here's where your team stands.`,
    blocks: [
      anything
        ? { type: 'facts', rows }
        : { type: 'text', html: 'Nothing is waiting on you this week.' },
      digest.offThisWeek.length > 0 && {
        type: 'heading',
        text: 'Off this week',
      },
      digest.offThisWeek.length > 0 && {
        type: 'list',
        items: digest.offThisWeek.map(esc),
      },
      digest.comingUp.length > 0 && { type: 'heading', text: 'Coming up' },
      digest.comingUp.length > 0 && {
        type: 'list',
        items: digest.comingUp.map(esc),
      },
      { type: 'button', label: 'Open My team', href: digest.url },
    ],
    footerNote: "You're getting this because people report to you in CentaHR.",
  });
};
