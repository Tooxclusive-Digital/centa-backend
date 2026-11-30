import { addDays } from '../calendar/calendar-time';

/** Text for an iCalendar field: backslashes, commas, semicolons, new lines. */
export const icsText = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

/** A UTC instant as iCalendar writes it: 20261128T090000Z. */
export const icsStamp = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

const icsDate = (date: string) => date.replace(/-/g, '');

/** Lines longer than 75 octets continue on the next line after a space. */
export function foldLine(line: string): string {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let size = 0;
  for (const char of line) {
    const width = Buffer.byteLength(char, 'utf8');
    const limit = parts.length ? 74 : 75;
    if (size + width > limit) {
      parts.push(current);
      current = '';
      size = 0;
    }
    current += char;
    size += width;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

export type FeedEvent = {
  uid: string;
  title: string;
  description?: string;
  /** Timed. */
  start?: Date;
  end?: Date;
  /** All-day: YYYY-MM-DD, end inclusive. */
  startDate?: string;
  endDate?: string;
  /** Busy (default) or free. */
  busy?: boolean;
  url?: string;
};

/** A subscribable calendar: refreshed hourly by clients that honour it. */
export function icsCalendar(
  name: string,
  events: FeedEvent[],
  now = new Date(),
): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//CentaHR//Calendar feeds//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${icsText(name)}`,
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H',
  ];
  for (const event of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${event.uid}@centahr.com`,
      `DTSTAMP:${icsStamp(now)}`,
    );
    if (event.startDate) {
      lines.push(
        `DTSTART;VALUE=DATE:${icsDate(event.startDate)}`,
        `DTEND;VALUE=DATE:${icsDate(addDays(event.endDate ?? event.startDate, 1))}`,
      );
    } else if (event.start && event.end) {
      lines.push(
        `DTSTART:${icsStamp(event.start)}`,
        `DTEND:${icsStamp(event.end)}`,
      );
    }
    lines.push(`SUMMARY:${icsText(event.title)}`);
    if (event.description) {
      lines.push(`DESCRIPTION:${icsText(event.description)}`);
    }
    if (event.url) lines.push(`URL:${event.url}`);
    lines.push(
      `TRANSP:${event.busy === false ? 'TRANSPARENT' : 'OPAQUE'}`,
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldLine).join('\r\n') + '\r\n';
}
