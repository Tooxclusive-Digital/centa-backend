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
  scheduled: { title: 'New one-to-one', heading: 'You have a one-to-one' },
  rescheduled: {
    title: 'One-to-one moved',
    heading: 'Your one-to-one has moved',
  },
  cancelled: {
    title: 'One-to-one cancelled',
    heading: 'Your one-to-one is cancelled',
  },
  reminder: {
    title: 'One-to-one tomorrow',
    heading: 'Your one-to-one is tomorrow',
  },
  soon: {
    title: 'One-to-one in 30 minutes',
    heading: 'Your one-to-one starts soon',
  },
  completed: {
    title: 'One-to-one notes',
    heading: 'Notes from your one-to-one',
  },
};

/** The subject line for each kind of one-to-one email. */
export function oneOnOneSubject(
  p: Pick<OneOnOneEmailProps, 'kind' | 'withName' | 'when'>,
) {
  switch (p.kind) {
    case 'scheduled':
      return `One-to-one with ${p.withName}: ${p.when}`;
    case 'rescheduled':
      return `Your one-to-one with ${p.withName} has moved to ${p.when}`;
    case 'cancelled':
      return `Your one-to-one with ${p.withName} on ${p.when} is cancelled`;
    case 'reminder':
      return `Reminder: one-to-one with ${p.withName} tomorrow, ${p.when}`;
    case 'soon':
      return `In 30 minutes: one-to-one with ${p.withName} at ${p.when}`;
    case 'completed':
      return `Notes from your one-to-one with ${p.withName}`;
  }
}

export const oneOnOneHtml = (p: OneOnOneEmailProps): string => {
  const copy = COPY[p.kind];
  const withName = `<strong>${esc(p.withName)}</strong>`;
  const lead = {
    scheduled: `${withName} has booked a one-to-one with you. It's in your calendar invite, and you can add to the agenda before you meet.`,
    rescheduled: `${withName} has moved your one-to-one${p.previousWhen ? ` from ${esc(p.previousWhen)}` : ''}.`,
    cancelled: `${withName} has cancelled your one-to-one.`,
    reminder: `A reminder that you meet ${withName} tomorrow. Add anything you'd like to talk about to the agenda.`,
    soon: `You meet ${withName} in 30 minutes. Have a look at the agenda before you start.`,
    completed: `Here's what was noted in your one-to-one with ${withName}.`,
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
               <p style="margin: 10px 0 0 0">These carry over to your next one-to-one.</p>`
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
        ? `${button(p.url, 'Open the one-to-one')}
                ${linkFallback(p.url)}`
        : undefined,
    footer: `<p style="margin: 0">Only you and ${esc(p.withName)} can change this one-to-one. HR can read it, but never your private notes.</p>`,
  });
};
