import {
  PLATFORM_BRAND,
  esc,
  renderEmail,
  strong,
} from '../email/email-layout';

export type OneOnOneEmailKind =
  | 'scheduled'
  | 'rescheduled'
  | 'cancelled'
  | 'reminder'
  | 'soon'
  | 'completed';

export interface OneOnOneEmailProps {
  kind: OneOnOneEmailKind;
  /** Who it's to. */
  firstName: string;
  /** The other person in the meeting. */
  withName: string;
  /** When it is, already formatted in the company's time zone. */
  when: string;
  /** For a reschedule: when it was. */
  previousWhen?: string;
  /** For a completed meeting: the shared notes and what's still open. */
  sharedNotes?: string;
  openItems?: string[];
  url?: string;
}

const COPY: Record<OneOnOneEmailKind, { title: string; heading: string }> = {
  scheduled: { title: 'New 1-on-1', heading: 'You have a 1-on-1' },
  rescheduled: {
    title: '1-on-1 moved',
    heading: 'Your 1-on-1 has moved',
  },
  cancelled: {
    title: '1-on-1 cancelled',
    heading: 'Your 1-on-1 is cancelled',
  },
  reminder: {
    title: '1-on-1 tomorrow',
    heading: 'Your 1-on-1 is tomorrow',
  },
  soon: {
    title: '1-on-1 in 30 minutes',
    heading: 'Your 1-on-1 starts soon',
  },
  completed: {
    title: '1-on-1 notes',
    heading: 'Notes from your 1-on-1',
  },
};

/** The subject line for each kind of 1-on-1 email. */
export function oneOnOneSubject(
  p: Pick<OneOnOneEmailProps, 'kind' | 'withName' | 'when'>,
) {
  switch (p.kind) {
    case 'scheduled':
      return `1-on-1 with ${p.withName}: ${p.when}`;
    case 'rescheduled':
      return `Your 1-on-1 with ${p.withName} has moved to ${p.when}`;
    case 'cancelled':
      return `Your 1-on-1 with ${p.withName} on ${p.when} is cancelled`;
    case 'reminder':
      return `Reminder: 1-on-1 with ${p.withName} tomorrow, ${p.when}`;
    case 'soon':
      return `In 30 minutes: 1-on-1 with ${p.withName} at ${p.when}`;
    case 'completed':
      return `Notes from your 1-on-1 with ${p.withName}`;
  }
}

export const oneOnOneHtml = (p: OneOnOneEmailProps): string => {
  const copy = COPY[p.kind];
  const withName = strong(p.withName);
  const lead = {
    scheduled: `${withName} has booked a 1-on-1 with you. It's in the calendar invite attached, and you can add to the agenda before you meet.`,
    rescheduled: `${withName} has moved your 1-on-1${p.previousWhen ? ` from ${esc(p.previousWhen)}` : ''}.`,
    cancelled: `${withName} has cancelled your 1-on-1.`,
    reminder: `A reminder that you meet ${withName} tomorrow. Add anything you'd like to talk about to the agenda.`,
    soon: `You meet ${withName} in 30 minutes. Have a look at the agenda before you start.`,
    completed: `Here's what was noted in your 1-on-1 with ${withName}.`,
  }[p.kind];
  const notes = p.kind === 'completed' ? p.sharedNotes?.trim() : '';
  const open = p.kind === 'completed' ? (p.openItems ?? []) : [];

  return renderEmail({
    brand: PLATFORM_BRAND,
    title: copy.title,
    preheader: oneOnOneSubject(p),
    headline: copy.heading,
    intro: `Hi ${esc(p.firstName)}, ${lead}`,
    blocks: [
      {
        type: 'facts',
        rows: [
          { label: 'With', value: esc(p.withName) },
          {
            label: p.kind === 'cancelled' ? 'Was' : 'When',
            value: esc(p.when),
            strong: p.kind !== 'cancelled',
          },
        ],
      },
      notes && { type: 'heading', text: 'Shared notes' },
      notes && { type: 'quote', html: esc(notes) },
      open.length > 0 && { type: 'heading', text: 'Still open' },
      open.length > 0 && { type: 'list', items: open.map(esc) },
      open.length > 0 && {
        type: 'note',
        html: 'These carry over to your next 1-on-1.',
      },
      p.url &&
        p.kind !== 'cancelled' && {
          type: 'button',
          label: 'Open the 1-on-1',
          href: p.url,
          showLink: true,
        },
    ],
    footerNote: `Only you and ${esc(p.withName)} can change this 1-on-1. HR can read it, but never your private notes.`,
  });
};
