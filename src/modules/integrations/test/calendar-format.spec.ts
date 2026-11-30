import { generateKeyPairSync, createVerify } from 'crypto';

import { addDays, isoDate, localSpan } from '../calendar/calendar-time';
import { describeChange, entryHash } from '../calendar/calendar-sync.service';
import type { CalendarEntry } from '../calendar/calendar.types';
import { offsetMinutes, zonedToUtc } from '../calendar/zoned-time';
import { foldLine, icsCalendar, icsText } from '../feeds/ics';
import { googleEventBody } from '../providers/google/google-calendar.client';
import { delegationAssertion } from '../providers/google/google-workspace';
import { graphEventBody } from '../providers/microsoft/microsoft-calendar.client';
import { mergeSettings } from '../settings/company-integrations.service';
import { DEFAULT_SETTINGS } from '../integration-keys';
import {
  namesList,
  plainText,
  portalPathFor,
  slackMessage,
  slackText,
} from '../slack/slack-notifications.service';

const meeting: CalendarEntry = {
  ownerUserId: 'u1',
  companyId: 'c1',
  title: '1-on-1: Chidi and Sani',
  description: 'Agenda in CentaHR.',
  timeZone: 'Africa/Lagos',
  start: new Date('2026-12-03T09:00:00Z'),
  end: new Date('2026-12-03T09:30:00Z'),
  attendees: [{ email: 'sani@example.com', name: 'Sani Yusuf' }],
  conference: true,
  url: 'https://app.centahr.com/ess/performance/one-on-ones/1',
};

const leave: CalendarEntry = {
  ownerUserId: 'u2',
  companyId: 'c1',
  title: 'Out of office',
  description: 'On leave.',
  timeZone: 'Africa/Lagos',
  allDay: { startDate: '2026-12-21', endDate: '2026-12-24' },
  attendees: [],
  conference: false,
  outOfOffice: { message: 'Back on Friday.' },
};

describe('calendar dates', () => {
  it('adds days across months and years without drifting', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(isoDate('2026-12-03')).toBe('2026-12-03');
  });

  it('spans whole days, or a morning or afternoon', () => {
    expect(
      localSpan({ startDate: '2026-12-21', endDate: '2026-12-24' }),
    ).toEqual({
      start: '2026-12-21T00:00:00',
      end: '2026-12-25T00:00:00',
    });
    expect(
      localSpan({
        startDate: '2026-12-21',
        endDate: '2026-12-21',
        partOfDay: 'PM',
      }),
    ).toEqual({ start: '2026-12-21T12:00:00', end: '2026-12-22T00:00:00' });
  });

  it('turns wall-clock time in a zone into UTC, across daylight saving', () => {
    expect(
      zonedToUtc('2026-12-01T12:00:00', 'Africa/Lagos').toISOString(),
    ).toBe('2026-12-01T11:00:00.000Z');
    expect(
      zonedToUtc('2026-07-01T09:00:00', 'Europe/London').toISOString(),
    ).toBe('2026-07-01T08:00:00.000Z');
    expect(
      zonedToUtc('2026-01-01T09:00:00', 'Europe/London').toISOString(),
    ).toBe('2026-01-01T09:00:00.000Z');
    expect(
      offsetMinutes(new Date('2026-12-01T00:00:00Z'), 'Africa/Lagos'),
    ).toBe(60);
  });
});

describe('Google event bodies', () => {
  it('invites the report and asks for a Meet link on create only', () => {
    const created = googleEventBody(meeting, {
      create: true,
      outOfOffice: false,
    });
    expect(created).toMatchObject({
      summary: meeting.title,
      start: { dateTime: '2026-12-03T09:00:00.000Z', timeZone: 'Africa/Lagos' },
      attendees: [{ email: 'sani@example.com', displayName: 'Sani Yusuf' }],
      source: { title: 'CentaHR', url: meeting.url },
    });
    expect(created.conferenceData).toBeDefined();
    expect(String(created.description)).toContain(meeting.url);
    const updated = googleEventBody(meeting, {
      create: false,
      outOfOffice: false,
    });
    expect(updated.conferenceData).toBeUndefined();
  });

  it('writes leave as out of office that declines meetings', () => {
    const body = googleEventBody(leave, { create: true, outOfOffice: true });
    expect(body).toMatchObject({
      eventType: 'outOfOffice',
      start: { dateTime: '2026-12-21T00:00:00', timeZone: 'Africa/Lagos' },
      end: { dateTime: '2026-12-25T00:00:00', timeZone: 'Africa/Lagos' },
      outOfOfficeProperties: {
        autoDeclineMode: 'declineAllConflictingInvitations',
        declineMessage: 'Back on Friday.',
      },
    });
    expect(body.attendees).toBeUndefined();
  });

  it('falls back to a busy all-day event where out of office is refused', () => {
    const body = googleEventBody(leave, { create: true, outOfOffice: false });
    expect(body).toMatchObject({
      start: { date: '2026-12-21' },
      end: { date: '2026-12-25' },
      transparency: 'opaque',
    });
    expect(body.eventType).toBeUndefined();
  });
});

describe('Outlook event bodies', () => {
  it('sends times in UTC with a Teams meeting', () => {
    const body = graphEventBody(meeting, { create: true, onlineMeeting: true });
    expect(body).toMatchObject({
      subject: meeting.title,
      start: { dateTime: '2026-12-03T09:00:00.000', timeZone: 'UTC' },
      showAs: 'busy',
      isOnlineMeeting: true,
      onlineMeetingProvider: 'teamsForBusiness',
    });
  });

  it('shows leave as out of office, all day or for half a day', () => {
    expect(
      graphEventBody(leave, { create: true, onlineMeeting: false }),
    ).toMatchObject({
      isAllDay: true,
      showAs: 'oof',
      end: { dateTime: '2026-12-25T00:00:00', timeZone: 'UTC' },
    });
    const morning = graphEventBody(
      {
        ...leave,
        allDay: { startDate: '2026-12-21', endDate: '2026-12-21' },
        outOfOffice: { message: 'Out', partOfDay: 'AM' },
      },
      { create: true, onlineMeeting: false },
    );
    expect(morning).toMatchObject({
      isAllDay: false,
      start: { dateTime: '2026-12-20T23:00:00.000', timeZone: 'UTC' },
      end: { dateTime: '2026-12-21T11:00:00.000', timeZone: 'UTC' },
    });
  });
});

describe('sync bookkeeping', () => {
  it('hashes the same entry the same, and a moved one differently', () => {
    expect(entryHash(meeting)).toBe(entryHash({ ...meeting }));
    expect(entryHash(meeting)).not.toBe(
      entryHash({ ...meeting, start: new Date('2026-12-03T10:00:00Z') }),
    );
    // Attendee order and case don't matter.
    expect(
      entryHash({ ...meeting, attendees: [{ email: 'SANI@example.com' }] }),
    ).toBe(
      entryHash({ ...meeting, attendees: [{ email: 'sani@example.com' }] }),
    );
  });

  it("tells a move or cancellation from CentaHR's own echo", () => {
    const link = {
      syncedStart: new Date('2026-12-03T09:00:00Z'),
      syncedEnd: new Date('2026-12-03T09:30:00Z'),
    };
    expect(describeChange(link, null)).toEqual({ kind: 'cancelled' });
    expect(
      describeChange(link, { cancelled: true, start: null, end: null }),
    ).toEqual({ kind: 'cancelled' });
    expect(
      describeChange(link, {
        cancelled: false,
        start: new Date('2026-12-03T09:00:20Z'),
        end: new Date('2026-12-03T09:30:00Z'),
      }),
    ).toBeNull();
    expect(
      describeChange(link, {
        cancelled: false,
        start: new Date('2026-12-04T09:00:00Z'),
        end: new Date('2026-12-04T09:45:00Z'),
      }),
    ).toMatchObject({ kind: 'moved' });
  });
});

describe('company settings', () => {
  it('keeps known keys of the right type over the defaults', () => {
    const merged = mergeSettings(DEFAULT_SETTINGS.calendar, {
      enabled: false,
      features: { leave: false, bogus: true },
      providers: { google_calendar: 'yes' },
      extra: 1,
    });
    expect(merged).toEqual({
      enabled: false,
      providers: { google_calendar: true, microsoft_calendar: true },
      features: { oneOnOnes: true, interviews: true, leave: false },
    });
  });

  it('lets a null default take a string', () => {
    expect(
      mergeSettings(DEFAULT_SETTINGS.slack, { channelId: 'C1' }).channelId,
    ).toBe('C1');
  });
});

describe('calendar feeds', () => {
  it('escapes text and folds long lines', () => {
    expect(icsText('A, B; C\nD\\')).toBe('A\\, B\\; C\\nD\\\\');
    const folded = foldLine(`SUMMARY:${'x'.repeat(100)}`);
    expect(folded.split('\r\n ').every((l) => Buffer.byteLength(l) <= 75)).toBe(
      true,
    );
  });

  it('writes all-day events with an exclusive end date', () => {
    const ics = icsCalendar(
      "Who's out",
      [
        {
          uid: 'leave-1',
          title: 'Ada – out',
          startDate: '2026-12-21',
          endDate: '2026-12-24',
          busy: false,
        },
      ],
      new Date('2026-12-01T00:00:00Z'),
    );
    expect(ics).toContain("X-WR-CALNAME:Who's out");
    expect(ics).toContain('UID:leave-1@centahr.com');
    expect(ics).toContain('DTSTART;VALUE=DATE:20261221');
    expect(ics).toContain('DTEND;VALUE=DATE:20261225');
    expect(ics).toContain('TRANSP:TRANSPARENT');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });
});

describe('Slack text', () => {
  it('escapes markup and lists names', () => {
    expect(slackText('<a> & b')).toBe('&lt;a&gt; &amp; b');
    expect(namesList([{ name: 'Ada', partialDay: null }])).toBe('Ada');
    expect(
      namesList([
        { name: 'Ada', partialDay: 'AM' },
        { name: 'Bayo', partialDay: null },
        { name: 'Chidi', partialDay: 'PM' },
      ]),
    ).toBe('Ada (morning), Bayo and Chidi (afternoon)');
  });

  it('turns announcement HTML into short plain text', () => {
    expect(plainText('<p>Hello <b>all</b></p><p>Office &amp; party</p>')).toBe(
      'Hello all\nOffice & party',
    );
    expect(plainText(`<p>${'a'.repeat(700)}</p>`, 50)).toHaveLength(50);
  });

  it('finds the portal page for an app screen or a type', () => {
    expect(
      portalPathFor('/screens/dashboard/leave/leave-history', 'message'),
    ).toBe('/ess/leave');
    expect(portalPathFor('/approvals', 'message')).toBe('/ess/approvals');
    expect(
      portalPathFor('/screens/dashboard/performance/goal-details', null),
    ).toBe('/ess/performance/goals');
    expect(portalPathFor(null, 'one_on_one')).toBe(
      '/ess/performance/one-on-ones',
    );
    expect(portalPathFor('/(tabs)', 'message')).toBe('/ess');
  });

  it('adds an Open in CentaHR button only when there is a link', () => {
    expect(slackMessage({ title: 'T' }).blocks).toHaveLength(1);
    expect(slackMessage({ title: 'T', url: 'https://x' }).blocks).toHaveLength(
      2,
    );
  });
});

describe('Workspace delegation', () => {
  it('signs a token request acting as the employee', () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', {
      modulusLength: 2048,
    });
    const jwt = delegationAssertion(
      {
        clientEmail: 'centa@project.iam.gserviceaccount.com',
        privateKey: privateKey
          .export({ type: 'pkcs8', format: 'pem' })
          .toString(),
        clientId: '123',
      },
      'ada@acme.com',
      ['https://www.googleapis.com/auth/calendar.events'],
      1_800_000_000,
    );
    const [header, claims, signature] = jwt.split('.');
    expect(JSON.parse(Buffer.from(claims, 'base64url').toString())).toEqual({
      iss: 'centa@project.iam.gserviceaccount.com',
      sub: 'ada@acme.com',
      scope: 'https://www.googleapis.com/auth/calendar.events',
      aud: 'https://oauth2.googleapis.com/token',
      iat: 1_800_000_000,
      exp: 1_800_003_600,
    });
    const verify = createVerify('RSA-SHA256');
    verify.update(`${header}.${claims}`);
    expect(verify.verify(publicKey, Buffer.from(signature, 'base64url'))).toBe(
      true,
    );
  });
});
