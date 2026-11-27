import { oneOnOneIcs } from 'src/modules/notification/helpers/one-on-one-ics';
import { oneOnOneSubject } from 'src/modules/notification/templates/one-on-one.html';

import {
  startingSoonWindow,
  tomorrowInLagos,
} from './one-on-one-notifier.service';

describe('one-to-one calendar invites', () => {
  const base = {
    meetingId: 'meeting-1',
    start: new Date('2026-11-28T08:00:00Z'),
    summary: 'One-to-one: Ada Obi and Tunde Bakare',
    url: 'https://app.centahr.com/ess/performance/one-on-ones/meeting-1',
    organizer: { name: 'Ada Obi', email: 'ada@example.test' },
    attendee: { name: 'Tunde Bakare', email: 'tunde@example.test' },
    sequence: 5,
  };

  it('is a 30-minute event, in UTC, with a stable ID', () => {
    const ics = oneOnOneIcs(base);
    expect(ics).toContain('METHOD:REQUEST');
    expect(ics).toContain('UID:meeting-1@centahr.com');
    expect(ics).toContain('DTSTART:20261128T080000Z');
    expect(ics).toContain('DTEND:20261128T083000Z');
    expect(ics).toContain('SEQUENCE:5');
    expect(ics.endsWith('\r\n')).toBe(true);
  });

  it('cancels the same event when the meeting is cancelled', () => {
    const ics = oneOnOneIcs({ ...base, cancelled: true });
    expect(ics).toContain('METHOD:CANCEL');
    expect(ics).toContain('STATUS:CANCELLED');
    expect(ics).toContain('UID:meeting-1@centahr.com');
  });

  it('escapes commas and semicolons in names', () => {
    const ics = oneOnOneIcs({
      ...base,
      summary: 'One-to-one: Obi, Ada; Bakare',
    });
    expect(ics).toContain('SUMMARY:One-to-one: Obi\\, Ada\; Bakare');
  });
});

describe('one-to-one reminders', () => {
  it('cover the whole of tomorrow in Lagos', () => {
    // 23:30 UTC on the 27th is already 00:30 on the 28th in Lagos.
    const { start, end } = tomorrowInLagos(new Date('2026-11-27T23:30:00Z'));
    expect(start.toISOString()).toBe('2026-11-28T23:00:00.000Z');
    expect(end.toISOString()).toBe('2026-11-29T23:00:00.000Z');
  });
});

describe('30-minute reminders', () => {
  it('pick the meetings 30 to 35 minutes after the run', () => {
    const { start, end } = startingSoonWindow(new Date('2026-11-28T08:30:00Z'));
    expect(start.toISOString()).toBe('2026-11-28T09:00:00.000Z');
    expect(end.toISOString()).toBe('2026-11-28T09:05:00.000Z');
  });

  it('use the run slot, so a late run neither skips nor repeats a meeting', () => {
    const late = startingSoonWindow(new Date('2026-11-28T08:34:59Z'));
    expect(late.start.toISOString()).toBe('2026-11-28T09:00:00.000Z');
    const next = startingSoonWindow(new Date('2026-11-28T08:35:00Z'));
    expect(next.start.toISOString()).toBe(late.end.toISOString());
  });
});

describe('one-to-one email subjects', () => {
  it('name the other person and the time', () => {
    expect(
      oneOnOneSubject({
        kind: 'scheduled',
        withName: 'Ada Obi',
        when: 'Friday 28 November, 09:00',
      }),
    ).toBe('One-to-one with Ada Obi: Friday 28 November, 09:00');
    expect(
      oneOnOneSubject({
        kind: 'cancelled',
        withName: 'Ada Obi',
        when: 'Friday 28 November, 09:00',
      }),
    ).toBe(
      'Your one-to-one with Ada Obi on Friday 28 November, 09:00 is cancelled',
    );
    expect(
      oneOnOneSubject({ kind: 'soon', withName: 'Ada Obi', when: '09:00' }),
    ).toBe('In 30 minutes: one-to-one with Ada Obi at 09:00');
  });
});
