import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

const FOOTER = 'Questions? Ask your HR team or company administrator.';

// ---------------------------------------------------------------------------
// Check-in reminder
// ---------------------------------------------------------------------------

export interface GoalCheckinHtmlProps {
  firstName: string;
  title: string;
  dueDate?: string;
  companyName?: string;
  url: string;
}

export const goalCheckinHtml = ({
  firstName,
  title,
  dueDate,
  companyName,
  url,
}: GoalCheckinHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Goal check-in',
    preheader: `Time to check in on your goal: ${title}`,
    eyebrow: companyName,
    headline: 'Time for a check-in',
    intro: `Hi ${esc(firstName)}, it's time to update your progress on ${strong(title)}.`,
    blocks: [
      dueDate && {
        type: 'facts',
        rows: [
          { label: 'Goal', value: esc(title) },
          { label: 'Due', value: esc(dueDate) },
        ],
      },
      { type: 'button', label: 'Update progress', href: url },
    ],
    footerNote: FOOTER,
  });

// ---------------------------------------------------------------------------
// Assignment
// ---------------------------------------------------------------------------

export interface GoalAssignmentHtmlProps {
  assignedBy: string;
  assignedTo: string;
  title: string;
  dueDate: string;
  description: string;
  progress: string;
  url: string;
}

export const goalAssignmentHtml = ({
  assignedBy,
  assignedTo,
  title,
  dueDate,
  description,
  progress,
  url,
}: GoalAssignmentHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'New goal',
    preheader: `${assignedBy} assigned you a new goal: ${title}`,
    headline: title,
    intro: `Hi ${esc(assignedTo)}, ${strong(assignedBy)} has given you a new goal.`,
    blocks: [
      description?.trim() && { type: 'quote', html: esc(description) },
      {
        type: 'facts',
        rows: [
          { label: 'Due', value: esc(dueDate), strong: true },
          { label: 'Status', value: esc(progress) },
        ],
      },
      { type: 'button', label: 'View goal', href: url },
    ],
    footerNote: FOOTER,
  });

// ---------------------------------------------------------------------------
// Update posted
// ---------------------------------------------------------------------------

export interface GoalUpdateHtmlProps {
  firstName: string;
  addedBy: string;
  title: string;
  url: string;
}

export const goalUpdateHtml = ({
  firstName,
  addedBy,
  title,
  url,
}: GoalUpdateHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Goal update',
    preheader: `${addedBy} posted an update on ${title}`,
    headline: 'New update on your goal',
    intro: `Hi ${esc(firstName)}, ${strong(addedBy)} posted an update on ${strong(title)}.`,
    blocks: [
      {
        type: 'text',
        html: 'Open the goal to see the latest progress and comments.',
      },
      { type: 'button', label: 'View update', href: url },
    ],
    footerNote: FOOTER,
  });

// ---------------------------------------------------------------------------
// Approval request
// ---------------------------------------------------------------------------

export interface GoalApprovalRequestHtmlProps {
  managerName: string;
  employeeName: string;
  title: string;
  dueDate: string;
  description: string;
  url: string;
}

export const goalApprovalRequestHtml = ({
  managerName,
  employeeName,
  title,
  dueDate,
  description,
  url,
}: GoalApprovalRequestHtmlProps): string =>
  renderEmail({
    brand: PLATFORM_BRAND,
    title: 'Goal to approve',
    preheader: `${employeeName} submitted a goal for your approval: ${title}`,
    headline: 'A goal needs your approval',
    intro: `Hi ${esc(managerName)}, ${strong(employeeName)} has set a goal that needs your review.`,
    blocks: [
      {
        type: 'facts',
        rows: [
          { label: 'Goal', value: esc(title) },
          { label: 'Employee', value: esc(employeeName) },
          { label: 'Due', value: esc(dueDate) },
        ],
      },
      description?.trim() && { type: 'quote', html: esc(description) },
      { type: 'button', label: 'Review goal', href: url },
    ],
    footerNote: FOOTER,
  });
