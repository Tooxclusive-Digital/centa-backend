import { button, esc, layout, panel, theme } from './_layout';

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

const row = (label: string, value: number) =>
  value
    ? `<tr><td style="padding: 6px 16px; color: ${theme.text}">${esc(label)}</td>
       <td style="padding: 6px 16px; text-align: right; font-weight: 700">${value}</td></tr>`
    : '';

const list = (title: string, items: string[]) =>
  items.length
    ? `<p style="margin: 18px 0 6px 0; font-weight: 700">${esc(title)}</p>
       <p style="margin: 0">${items.map(esc).join('<br />')}</p>`
    : '';

export const managerDigestHtml = (digest: ManagerDigest): string =>
  layout({
    title: 'Your week ahead',
    preheader: 'What needs you this week, and what’s coming up for your team.',
    heading: 'Your week ahead',
    subheading: `Hi <strong>${esc(digest.firstName)}</strong>, here’s where your team stands.`,
    body: `${panel(`
        ${row('Waiting for your approval', digest.approvals)}
        ${row('Overdue tasks on your team', digest.overdueTasks)}
        ${row('Reviews to start', digest.reviewsToStart)}
        ${row('Onboarding and offboarding items', digest.checklistItems)}
      `)}
      ${list('Off this week', digest.offThisWeek)}
      ${list('Coming up', digest.comingUp)}
      <div style="margin-top: 22px">${button(digest.url, 'Open My team')}</div>`,
  });
