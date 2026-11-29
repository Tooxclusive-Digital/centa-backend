import {
  button,
  detailRow,
  esc,
  layout,
  linkFallback,
  panel,
  theme,
} from './_layout';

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
  const withName = `<strong>${esc(p.withName)}</strong>`;
  const lead = {
    scheduled: `${withName} has booked a 1-on-1 with you. It's in your calendar invite, and you can add to the agenda before you meet.`,
    rescheduled: `${withName} has moved your 1-on-1${p.previousWhen ? ` from ${esc(p.previousWhen)}` : ''}.`,
    cancelled: `${withName} has cancelled your 1-on-1.`,
    reminder: `A reminder that you meet ${withName} tomorrow. Add anything you'd like to talk about to the agenda.`,
    soon: `You meet ${withName} in 30 minutes. Have a look at the agenda before you start.`,
    completed: `Here's what was noted in your 1-on-1 with ${withName}.`,
  }[p.kind];

  const details = panel(
    [
      detailRow('With', p.withName),
      detailRow(p.kind === 'cancelled' ? 'Was' : 'When', p.when),
    ].join(''),
  );

  const notes =
    p.kind === 'completed'
      ? `${
          p.sharedNotes?.trim()
            ? `<p style="margin: 20px 0 6px 0; font-weight: 600">Shared notes</p>
               <p style="margin: 0; white-space: pre-wrap; color: ${theme.text}">${esc(p.sharedNotes)}</p>`
            : ''
        }${
          p.openItems?.length
            ? `<p style="margin: 20px 0 6px 0; font-weight: 600">Still open</p>
               <ul style="margin: 0; padding-left: 20px">${p.openItems
                 .map(
                   (item) => `<li style="margin: 0 0 4px 0">${esc(item)}</li>`,
                 )
                 .join('')}</ul>
               <p style="margin: 10px 0 0 0">These carry over to your next 1-on-1.</p>`
            : ''
        }`
      : '';

  return layout({
    title: copy.title,
    preheader: oneOnOneSubject(p),
    heading: copy.heading,
    subheading: `<span style="color: ${theme.text}">Hi ${esc(p.firstName)},</span>`,
    body: `<p style="margin: 0 0 14px 0">${lead}</p>
                ${details}
                ${notes}`,
    cta:
      p.url && p.kind !== 'cancelled'
        ? `${button(p.url, 'Open the 1-on-1')}
                ${linkFallback(p.url)}`
        : undefined,
    footer: `<p style="margin: 0">Only you and ${esc(p.withName)} can change this 1-on-1. HR can read it, but never your private notes.</p>`,
  });
};
