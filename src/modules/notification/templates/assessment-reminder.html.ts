import {
  PLATFORM_BRAND,
  esc,
  link,
  renderEmail,
  strong,
} from '../email/email-layout';

export interface ReviewReminder {
  /** Whose review it is. */
  employeeName: string;
  cycleName: string;
  /** YYYY-MM-DD, or a timestamp starting with one. */
  dueDate?: string | null;
  /** The reader's own self-review, rather than one they write for someone. */
  isSelf: boolean;
  url: string;
}

export interface AssessmentReminderHtmlProps {
  firstName: string;
  companyName: string;
  overdue: boolean;
  /** Every review the reader has to finish; never empty. */
  reviews: ReviewReminder[];
}

/** "31 December 2026". Read as UTC, so the day never shifts. */
function longDate(value?: string | null): string {
  const day = new Date(`${String(value ?? '').slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(day.getTime())) return '';
  return day.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** "Q4 review", without doubling up on "Annual review". */
const cycleReview = (name: string) =>
  /\breviews?$/i.test(name.trim()) ? name.trim() : `${name.trim()} review`;

export function assessmentReminderSubject(
  reviews: Pick<ReviewReminder, 'cycleName'>[],
  overdue: boolean,
): string {
  const suffix = overdue ? ' overdue' : '';
  if (reviews.length > 1) {
    return `Reminder: ${reviews.length} performance reviews${suffix || ' to finish'}`;
  }
  const name = reviews[0]?.cycleName?.trim();
  return `Reminder: ${name ? cycleReview(name) : 'performance review'}${suffix}`;
}

export const assessmentReminderHtml = ({
  firstName,
  companyName,
  overdue,
  reviews,
}: AssessmentReminderHtmlProps): string => {
  const subject = assessmentReminderSubject(reviews, overdue);
  const whose = (r: ReviewReminder) =>
    r.isSelf ? 'Your self-review' : r.employeeName.trim() || 'Team member';
  const dueLabel = overdue ? 'Was due' : 'Due';
  const shared = {
    brand: PLATFORM_BRAND,
    title: 'Performance review',
    preheader: `${subject}.`,
    eyebrow: companyName,
    footerNote: 'Questions? Ask your HR team or company administrator.',
  };
  const hello = firstName.trim() ? `Hi ${esc(firstName.trim())}` : 'Hi';

  if (reviews.length === 1) {
    const [review] = reviews;
    const due = longDate(review.dueDate);
    return renderEmail({
      ...shared,
      headline: overdue
        ? 'A performance review is overdue'
        : 'A performance review is waiting',
      intro: `${hello}, there's a performance review to finish in the ${strong(review.cycleName)} cycle.`,
      blocks: [
        {
          type: 'facts',
          rows: [
            { label: 'Cycle', value: esc(review.cycleName) },
            { label: 'Review', value: esc(whose(review)) },
            due && { label: dueLabel, value: esc(due), strong: true },
          ],
        },
        { type: 'button', label: 'Complete review', href: review.url },
      ],
    });
  }

  return renderEmail({
    ...shared,
    headline: overdue
      ? `${reviews.length} performance reviews are overdue`
      : `${reviews.length} performance reviews are waiting`,
    intro: `${hello}, these performance reviews still need finishing. Choose one to open it.`,
    blocks: [
      {
        type: 'list',
        items: reviews.map((r) => {
          const due = longDate(r.dueDate);
          return `${link(whose(r), r.url)}, ${esc(r.cycleName)}${due ? ` (${dueLabel.toLowerCase()} ${esc(due)})` : ''}`;
        }),
      },
    ],
  });
};
