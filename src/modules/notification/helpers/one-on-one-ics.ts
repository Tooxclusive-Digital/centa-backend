/** Text for an iCalendar field: commas, semicolons and new lines escaped. */
const text = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

/** A UTC date-time as iCalendar writes it: 20261128T090000Z. */
const stamp = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

/**
 * A calendar invite for a one-to-one, so it lands in Google Calendar or
 * Outlook. The same UID every time, with a rising SEQUENCE, so a move or a
 * cancellation updates the event already there rather than adding another.
 */
export function oneOnOneIcs(p: {
  meetingId: string;
  start: Date;
  minutes?: number;
  summary: string;
  url?: string;
  organizer: { name: string; email: string };
  attendee: { name: string; email: string };
  cancelled?: boolean;
  sequence: number;
}) {
  const end = new Date(p.start.getTime() + (p.minutes ?? 30) * 60_000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CentaHR//One-to-ones//EN',
    'CALSCALE:GREGORIAN',
    `METHOD:${p.cancelled ? 'CANCEL' : 'REQUEST'}`,
    'BEGIN:VEVENT',
    `UID:${p.meetingId}@centahr.com`,
    `SEQUENCE:${p.sequence}`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(p.start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${text(p.summary)}`,
    ...(p.url
      ? [`DESCRIPTION:${text(`Agenda and notes: ${p.url}`)}`, `URL:${p.url}`]
      : []),
    `ORGANIZER;CN=${text(p.organizer.name)}:mailto:${p.organizer.email}`,
    `ATTENDEE;CN=${text(p.attendee.name)};ROLE=REQ-PARTICIPANT;RSVP=FALSE:mailto:${p.attendee.email}`,
    `STATUS:${p.cancelled ? 'CANCELLED' : 'CONFIRMED'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}
