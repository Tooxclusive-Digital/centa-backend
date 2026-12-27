import { SchedulerRegistry } from '@nestjs/schedule';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

import { CalendarSyncService } from 'src/modules/integrations/calendar/calendar-sync.service';
import type { CalendarEntry } from 'src/modules/integrations/calendar/calendar.types';
import { GoogleCalendarClient } from 'src/modules/integrations/providers/google/google-calendar.client';
import { GoogleOAuth } from 'src/modules/integrations/providers/google/google-oauth';
import { ProviderError } from 'src/modules/integrations/providers/provider-error';
import { SlackClient } from 'src/modules/integrations/providers/slack/slack.client';
import { SlackNotificationsService } from 'src/modules/integrations/slack/slack-notifications.service';
import { InterviewsService } from 'src/modules/recruitment/interviews/interviews.service';
import type { User } from 'src/common/types/user.type';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Integrations end to end, with Google and Slack replaced at the edge:
 * signing in with signed state, encrypted tokens, 1-on-1s, interviews and
 * leave on people's calendars, changes made in a calendar coming back,
 * calendar feeds, Slack, availability and candidate email.
 *
 * In the demo company Chidi manages Sani; Ifeoma is an HR manager.
 */
const INTEGRATION_ENV = {
  INTEGRATIONS_ENCRYPTION_KEY: randomBytes(32).toString('base64'),
  INTEGRATIONS_STATE_SECRET: 'integration-state-secret',
  GOOGLE_CLIENT_ID: 'google-client',
  GOOGLE_CLIENT_SECRET: 'google-secret',
  GOOGLE_CALENDAR_REDIRECT_URI:
    'http://api.test/api/integrations/google-calendar/callback',
  SLACK_CLIENT_ID: 'slack-client',
  SLACK_CLIENT_SECRET: 'slack-secret',
  SLACK_REDIRECT_URI: 'http://api.test/api/integrations/slack/callback',
  API_PUBLIC_URL: 'http://api.test',
  // Google is "coming soon" by default; these tests exercise it live.
  INTEGRATIONS_COMING_SOON: 'none',
};

describe('Integrations', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let hrToken: string;
  const ids: Record<string, string> = {};
  const userIds: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
  const saved: Record<string, string | undefined> = {};

  // Google and Slack, at the edge.
  const created: CalendarEntry[] = [];
  let eventCount = 0;
  const createEvent = jest.spyOn(GoogleCalendarClient.prototype, 'createEvent');
  const updateEvent = jest.spyOn(GoogleCalendarClient.prototype, 'updateEvent');
  const deleteEvent = jest.spyOn(GoogleCalendarClient.prototype, 'deleteEvent');
  const getEvent = jest.spyOn(GoogleCalendarClient.prototype, 'getEvent');
  const busy = jest.spyOn(GoogleCalendarClient.prototype, 'busy');
  const exchangeCode = jest.spyOn(GoogleOAuth.prototype, 'exchangeCode');
  const account = jest.spyOn(GoogleOAuth.prototype, 'account');
  const refresh = jest.spyOn(GoogleOAuth.prototype, 'refresh');
  const revoke = jest.spyOn(GoogleOAuth.prototype, 'revoke');
  const slackExchange = jest.spyOn(SlackClient.prototype, 'exchangeCode');
  const slackPost = jest.spyOn(SlackClient.prototype, 'post');
  const slackLookup = jest.spyOn(SlackClient.prototype, 'userIdByEmail');
  const slackChannels = jest.spyOn(SlackClient.prototype, 'channels');
  const slackRevoke = jest.spyOn(SlackClient.prototype, 'revoke');

  async function until<T>(
    read: () => Promise<T> | T,
    ms = 8000,
  ): Promise<NonNullable<T>> {
    const end = Date.now() + ms;
    for (;;) {
      const value = await read();
      if (value) return value as NonNullable<T>;
      if (Date.now() > end) throw new Error('Timed out waiting');
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session.token!;
  }

  /** Signs a person in to Google through CentaHR's real connect flow. */
  async function connectGoogle(name: string) {
    const start = await h.api(
      'GET',
      `/api/integrations/calendar/google_calendar/connect?returnTo=${encodeURIComponent('http://portal.test/ess/profile')}`,
      { token: tokens[name] },
    );
    expect(start.status).toBe(200);
    const url = new URL(start.data.url);
    expect(url.origin).toBe('https://accounts.google.com');
    expect(url.searchParams.get('scope')).toContain('calendar.events');
    expect(url.searchParams.get('scope')).not.toContain('gmail');
    const state = url.searchParams.get('state')!;
    const callback = await h.api(
      'GET',
      `/api/integrations/google-calendar/callback?code=${name}&state=${encodeURIComponent(state)}`,
    );
    expect(callback.status).toBe(200);
    expect(String(callback.json)).toContain('CENTA_INTEGRATION_RESULT');
    const [row] = await h.sql<{ id: string }>(
      `select c.id from integration_connections c
         join users u on u.id = c.user_id
        where u.email = $1 and c.provider = 'google_calendar'`,
      [emailOf(name)],
    );
    return row.id;
  }

  beforeAll(async () => {
    for (const [key, value] of Object.entries(INTEGRATION_ENV)) {
      saved[key] = process.env[key];
      process.env[key] = value;
    }

    exchangeCode.mockImplementation(async (_app, code) => ({
      accessToken: `access-${code}`,
      refreshToken: `refresh-${code}`,
      expiresAt: new Date(Date.now() + 3600_000),
      scopes: 'openid email https://www.googleapis.com/auth/calendar.events',
    }));
    account.mockImplementation(async (token) => ({
      id: `g-${token}`,
      email: emailOf(token.replace(/^access-/, '')),
    }));
    revoke.mockResolvedValue(undefined);
    createEvent.mockImplementation(async (_token, _cal, entry) => {
      created.push(entry);
      return {
        id: `evt-${++eventCount}`,
        meetingLink: entry.conference
          ? `https://meet.google.com/x-${eventCount}`
          : null,
        cancelled: false,
        start: entry.start ?? null,
        end: entry.end ?? null,
      };
    });
    updateEvent.mockImplementation(async (_token, _cal, id, entry) => ({
      id,
      meetingLink: null,
      cancelled: false,
      start: entry.start ?? null,
      end: entry.end ?? null,
    }));
    deleteEvent.mockResolvedValue(undefined);
    slackExchange.mockResolvedValue({
      accessToken: 'xoxb-test',
      refreshToken: null,
      expiresAt: null,
      scopes: 'chat:write',
      teamId: 'T1',
      teamName: 'Acme Slack',
      botUserId: 'B1',
    });
    slackPost.mockResolvedValue(undefined);
    slackLookup.mockImplementation(async (_token, email) => `U-${email}`);
    slackChannels.mockResolvedValue([
      { id: 'C1', name: 'general', isPrivate: false },
    ]);
    slackRevoke.mockResolvedValue(undefined);

    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    await addReferenceData(h, companyId);
    hrToken = (await h.signIn(hr.email, hr.password)).token!;
    tokens.hr = hrToken;
    userIds.hr = hr.userId;
    await importDemoEmployees(h, hrToken, run);

    for (const name of ['chidi.nwosu', 'sani.yusuf', 'ifeoma.nnaji']) {
      const [row] = await h.sql<{ id: string; user_id: string }>(
        'select id, user_id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
      userIds[name] = row.user_id;
      tokens[name] = await signInAs(name);
    }
  });

  afterAll(async () => {
    await h?.stop();
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    jest.restoreAllMocks();
  });

  describe('the integrations page', () => {
    it('shows HR the defaults and what this server offers', async () => {
      const res = await h.api('GET', '/api/integrations', { token: hrToken });
      expect(res.status).toBe(200);
      expect(res.data.available).toMatchObject({
        google_calendar: true,
        microsoft_calendar: false,
        slack: true,
        calendar_feeds: true,
      });
      expect(res.data.settings.calendar).toMatchObject({
        enabled: true,
        features: { oneOnOnes: true, interviews: true, leave: true },
      });
      expect(res.data.settings.calendar_feeds.enabled).toBe(false);
      expect(res.data.canManage).toBe(true);
      expect(res.data.comingSoon).toEqual([]);
      // Jobs run by default (RUN_JOBS unset): the crons are registered.
      expect(h.get(SchedulerRegistry).getCronJobs().size).toBeGreaterThan(0);
    });

    it('is not for employees', async () => {
      const res = await h.api('GET', '/api/integrations', {
        token: tokens['sani.yusuf'],
      });
      expect(res.status).toBe(403);
    });

    it('saves known settings and ignores the rest', async () => {
      const res = await h.api('PATCH', '/api/integrations/settings/calendar', {
        token: hrToken,
        body: { features: { interviews: false, bogus: true }, nonsense: 1 },
      });
      expect(res.status).toBe(200);
      expect(res.data).toEqual({
        enabled: true,
        providers: { google_calendar: true, microsoft_calendar: true },
        features: { oneOnOnes: true, interviews: false, leave: true },
      });
      await h.api('PATCH', '/api/integrations/settings/calendar', {
        token: hrToken,
        body: { features: { interviews: true } },
      });
      const unknown = await h.api('PATCH', '/api/integrations/settings/zoom', {
        token: hrToken,
        body: {},
      });
      expect(unknown.status).toBe(404);
    });
  });

  describe('connecting a calendar', () => {
    let chidiConnection: string;

    it('signs in with signed state and keeps the tokens encrypted', async () => {
      chidiConnection = await connectGoogle('chidi.nwosu');
      const [row] = await h.sql<{
        access_token_enc: string;
        refresh_token_enc: string;
        account_label: string;
      }>('select * from integration_connections where id = $1', [
        chidiConnection,
      ]);
      expect(row.account_label).toBe(emailOf('chidi.nwosu'));
      expect(row.access_token_enc).not.toContain('access-chidi');
      expect(row.refresh_token_enc).not.toContain('refresh-chidi');

      const me = await h.api('GET', '/api/integrations/me', {
        token: tokens['chidi.nwosu'],
      });
      expect(me.status).toBe(200);
      const google = me.data.calendars.find(
        (c: { provider: string }) => c.provider === 'google_calendar',
      );
      expect(google.connection).toMatchObject({
        accountLabel: emailOf('chidi.nwosu'),
        status: 'active',
      });
      const body = JSON.stringify(me.json);
      expect(body).not.toContain('access-chidi');
      expect(body).not.toContain('refresh-chidi');

      const audit = await h.sql<{ changes: unknown }>(
        `select changes from audit_logs where entity = 'integration_connection' and entity_id = $1`,
        [chidiConnection],
      );
      expect(audit.length).toBeGreaterThan(0);
      expect(JSON.stringify(audit)).not.toContain('access-chidi');
    });

    it('refuses a forged state, and sends people back only to CentaHR', async () => {
      const start = await h.api(
        'GET',
        `/api/integrations/calendar/google_calendar/connect?returnTo=${encodeURIComponent('https://evil.example/steal')}`,
        { token: tokens['ifeoma.nnaji'] },
      );
      const state = new URL(start.data.url).searchParams.get('state')!;
      const [body] = state.split('.');
      const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
      expect(payload.returnTo).toBeNull();
      const forged = Buffer.from(
        JSON.stringify({ ...payload, userId: userIds['chidi.nwosu'] }),
      ).toString('base64url');
      const res = await h.api(
        'GET',
        `/api/integrations/google-calendar/callback?code=ifeoma.nnaji&state=${forged}.${state.split('.')[1]}`,
      );
      expect(res.status).toBe(400);
      expect(String(res.json)).toContain('expired');
      const rows = await h.sql(
        `select 1 from integration_connections where user_id = $1`,
        [userIds['ifeoma.nnaji']],
      );
      expect(rows).toHaveLength(0);
    });

    it('marks a revoked calendar for reconnecting, and falls back to an invite', async () => {
      await h.sql(
        `update integration_connections set access_token_expires_at = now() - interval '1 hour' where id = $1`,
        [chidiConnection],
      );
      refresh.mockRejectedValueOnce(
        new ProviderError(
          'Google token refresh: invalid_grant',
          400,
          'invalid_grant',
          true,
        ),
      );
      const booked = await h.api('POST', '/api/one-on-ones', {
        token: tokens['chidi.nwosu'],
        body: {
          reportEmployeeId: ids['sani.yusuf'],
          scheduledFor: new Date(Date.now() + 9 * 86_400_000).toISOString(),
        },
      });
      expect(booked.status).toBeLessThan(300);
      await until(async () => {
        const [row] = await h.sql<{ status: string }>(
          'select status from integration_connections where id = $1',
          [chidiConnection],
        );
        return row.status === 'needs_reconnect';
      });
      const [email] = await h.emailsTo(
        emailOf('sani.yusuf'),
        /^1-on-1 with Chidi/,
      );
      const attachments =
        (email as { attachments?: { filename: string }[] }).attachments ?? [];
      expect(attachments.map((a) => a.filename)).toEqual(['1-on-1.ics']);

      // Reconnecting brings it back.
      await connectGoogle('chidi.nwosu');
      const [row] = await h.sql<{ status: string }>(
        'select status from integration_connections where id = $1',
        [chidiConnection],
      );
      expect(row.status).toBe('active');
    });
  });

  describe('1-on-1s', () => {
    let meetingId: string;

    it("go on the manager's calendar instead of a separate invite", async () => {
      const before = createEvent.mock.calls.length;
      const booked = await h.api('POST', '/api/one-on-ones', {
        token: tokens['chidi.nwosu'],
        body: {
          reportEmployeeId: ids['sani.yusuf'],
          scheduledFor: new Date(Date.now() + 3 * 86_400_000).toISOString(),
          durationMins: 45,
        },
      });
      expect(booked.status).toBeLessThan(300);
      meetingId = booked.data.id;

      const entry = await until(() =>
        created
          .slice(before)
          .find(
            (e) => e.title.startsWith('1-on-1') && e.url?.endsWith(meetingId),
          ),
      );
      expect(entry.ownerUserId).toBe(userIds['chidi.nwosu']);
      expect(entry.attendees).toEqual([
        { email: emailOf('sani.yusuf'), name: 'Sani Yusuf' },
      ]);
      expect(entry.conference).toBe(true);
      expect(entry.end!.getTime() - entry.start!.getTime()).toBe(45 * 60_000);

      const links = await until(() =>
        h.sql('select * from calendar_event_links where source_id = $1', [
          meetingId,
        ]),
      );
      expect(links).toHaveLength(1);

      const detail = await h.api('GET', `/api/one-on-ones/${meetingId}`, {
        token: tokens['sani.yusuf'],
      });
      expect(detail.data).toMatchObject({
        durationMins: 45,
        onCalendar: true,
        meetingLink: expect.stringMatching(/^https:\/\/meet\.google\.com\//),
      });

      const emails = await h.emailsTo(
        emailOf('sani.yusuf'),
        /^1-on-1 with Chidi/,
      );
      const latest = emails[emails.length - 1] as {
        attachments?: unknown[];
      };
      expect(latest.attachments ?? []).toHaveLength(0);
    });

    it('moves and cancels the calendar event with the meeting', async () => {
      const moved = new Date(Date.now() + 4 * 86_400_000);
      moved.setUTCSeconds(0, 0);
      const updates = updateEvent.mock.calls.length;
      await h.api('PATCH', `/api/one-on-ones/${meetingId}`, {
        token: tokens['chidi.nwosu'],
        body: { scheduledFor: moved.toISOString() },
      });
      const update = await until(() => updateEvent.mock.calls[updates]);
      expect(update[3].start!.toISOString()).toBe(moved.toISOString());

      const deletes = deleteEvent.mock.calls.length;
      await h.api('PATCH', `/api/one-on-ones/${meetingId}`, {
        token: tokens['chidi.nwosu'],
        body: { status: 'cancelled' },
      });
      await until(() => deleteEvent.mock.calls.length > deletes);
      await until(
        async () =>
          (
            await h.sql(
              'select 1 from calendar_event_links where source_id = $1',
              [meetingId],
            )
          ).length === 0,
      );
    });

    it('follows a move or deletion made in the calendar', async () => {
      const booked = await h.api('POST', '/api/one-on-ones', {
        token: tokens['chidi.nwosu'],
        body: {
          reportEmployeeId: ids['sani.yusuf'],
          scheduledFor: new Date(Date.now() + 5 * 86_400_000).toISOString(),
        },
      });
      const id = booked.data.id as string;
      const [link] = await until(() =>
        h
          .sql<{
            external_event_id: string;
            connection_id: string;
          }>(
            'select external_event_id, connection_id from calendar_event_links where source_id = $1',
            [id],
          )
          .then((rows) => (rows.length ? rows : null)),
      );

      const newStart = new Date(Date.now() + 6 * 86_400_000);
      newStart.setUTCSeconds(0, 0);
      // Other events on this calendar are as CentaHR left them.
      const others = await h.sql<{
        external_event_id: string;
        synced_start: Date;
        synced_end: Date;
      }>(
        'select external_event_id, synced_start, synced_end from calendar_event_links where connection_id = $1',
        [link.connection_id],
      );
      const unchanged = (eventId: string) => {
        const other = others.find((o) => o.external_event_id === eventId);
        return other
          ? {
              id: eventId,
              meetingLink: null,
              cancelled: false,
              start: new Date(other.synced_start),
              end: new Date(other.synced_end),
            }
          : null;
      };
      getEvent.mockImplementation(async (_t, _c, eventId) =>
        eventId === link.external_event_id
          ? {
              id: eventId,
              meetingLink: null,
              cancelled: false,
              start: newStart,
              end: new Date(newStart.getTime() + 60 * 60_000),
            }
          : unchanged(eventId),
      );
      const updatesBefore = updateEvent.mock.calls.length;
      const calendar = h.get(CalendarSyncService);
      expect((await calendar.checkConnection(link.connection_id)).changed).toBe(
        1,
      );
      const [meeting] = await h.sql<{
        scheduled_for: Date;
        duration_mins: number;
      }>('select scheduled_for, duration_mins from one_on_ones where id = $1', [
        id,
      ]);
      expect(new Date(meeting.scheduled_for).toISOString()).toBe(
        newStart.toISOString(),
      );
      expect(meeting.duration_mins).toBe(60);
      // The move came from the calendar: nothing is written back.
      expect(updateEvent.mock.calls.length).toBe(updatesBefore);
      expect((await calendar.checkConnection(link.connection_id)).changed).toBe(
        0,
      );

      getEvent.mockImplementation(async (_t, _c, eventId) =>
        eventId === link.external_event_id ? null : unchanged(eventId),
      );
      expect((await calendar.checkConnection(link.connection_id)).changed).toBe(
        1,
      );
      const [after] = await h.sql<{ status: string }>(
        'select status from one_on_ones where id = $1',
        [id],
      );
      expect(after.status).toBe('cancelled');
      getEvent.mockReset();
    });

    it('stay off calendars when the company switches 1-on-1s off', async () => {
      // One already on the calendar before the switch.
      const earlier = await h.api('POST', '/api/one-on-ones', {
        token: tokens['chidi.nwosu'],
        body: {
          reportEmployeeId: ids['sani.yusuf'],
          scheduledFor: new Date(Date.now() + 8 * 86_400_000).toISOString(),
        },
      });
      await h.get(CalendarSyncService).sync('one_on_one', earlier.data.id);
      await h.api('PATCH', '/api/integrations/settings/calendar', {
        token: hrToken,
        body: { features: { oneOnOnes: false } },
      });
      const deletes = deleteEvent.mock.calls.length;
      const kept = await h
        .get(CalendarSyncService)
        .sync('one_on_one', earlier.data.id);
      expect(kept.outcomes[0].result).toBe('skipped');
      // Left on the calendar: deleting would tell the report it's cancelled.
      expect(deleteEvent.mock.calls.length).toBe(deletes);
      expect(
        await h.sql('select 1 from calendar_event_links where source_id = $1', [
          earlier.data.id,
        ]),
      ).toHaveLength(1);
      const before = created.length;
      const booked = await h.api('POST', '/api/one-on-ones', {
        token: tokens['chidi.nwosu'],
        body: {
          reportEmployeeId: ids['sani.yusuf'],
          scheduledFor: new Date(Date.now() + 7 * 86_400_000).toISOString(),
        },
      });
      const result = await h
        .get(CalendarSyncService)
        .sync('one_on_one', booked.data.id);
      expect(result.outcomes[0].result).toBe('skipped');
      expect(created.length).toBe(before);
      await h.api('PATCH', '/api/integrations/settings/calendar', {
        token: hrToken,
        body: { features: { oneOnOnes: true } },
      });
    });
  });

  describe('leave', () => {
    let leaveTypeId: string;

    beforeAll(async () => {
      const [type] = await h.sql<{ id: string }>(
        `insert into leave_types (company_id, name) values ($1, 'Annual') returning id`,
        [companyId],
      );
      leaveTypeId = type.id;
    });

    const approvedLeave = async (start: string, end: string) => {
      const [row] = await h.sql<{ id: string }>(
        `insert into leave_requests (company_id, employee_id, leave_type_id, start_date, end_date, status, total_days)
         values ($1, $2, $3, $4, $5, 'approved', 1) returning id`,
        [companyId, ids['sani.yusuf'], leaveTypeId, start, end],
      );
      return row.id;
    };

    it('goes on the calendar as out of office when someone connects', async () => {
      const leaveId = await approvedLeave(day(20), day(23));
      const before = created.length;
      await connectGoogle('sani.yusuf');
      const entry = await until(() =>
        created.slice(before).find((e) => e.title === 'Out of office'),
      );
      expect(entry.ownerUserId).toBe(userIds['sani.yusuf']);
      expect(entry.allDay).toEqual({ startDate: day(20), endDate: day(23) });
      expect(entry.outOfOffice?.message).toMatch(/back on/);
      expect(entry.attendees).toEqual([]);
      await until(
        async () =>
          (
            await h.sql(
              'select 1 from calendar_event_links where source_id = $1',
              [leaveId],
            )
          ).length === 1,
      );
    });

    it("comes off when it's no longer approved", async () => {
      const leaveId = await approvedLeave(day(30), day(30));
      await h.get(CalendarSyncService).sync('leave', leaveId);
      await h.sql(
        `update leave_requests set status = 'rejected' where id = $1`,
        [leaveId],
      );
      const deletes = deleteEvent.mock.calls.length;
      const result = await h.get(CalendarSyncService).sync('leave', leaveId);
      expect(result.removed).toEqual([userIds['sani.yusuf']]);
      expect(deleteEvent.mock.calls.length).toBe(deletes + 1);
    });

    it("feeds a manager's subscribed calendar, until the link is reset", async () => {
      await approvedLeave(day(0), day(1));
      const off = await h.api('GET', '/api/integrations/me', {
        token: tokens['chidi.nwosu'],
      });
      expect(off.data.feeds).toEqual([]);

      await h.api('PATCH', '/api/integrations/settings/calendar_feeds', {
        token: hrToken,
        body: { enabled: true },
      });
      const me = await h.api('GET', '/api/integrations/me', {
        token: tokens['chidi.nwosu'],
      });
      const whosOut = me.data.feeds.find(
        (f: { kind: string }) => f.kind === 'whos_out',
      );
      expect(me.data.feeds.map((f: { kind: string }) => f.kind)).toEqual([
        'whos_out',
        'holidays',
        'my_shifts',
      ]);
      expect(whosOut.webcalUrl).toMatch(
        /^webcal:\/\/api\.test\/api\/calendar-feeds\//,
      );
      const path = new URL(whosOut.url).pathname;

      const ics = await h.api('GET', path);
      expect(ics.status).toBe(200);
      expect(String(ics.json)).toContain('BEGIN:VCALENDAR');
      expect(String(ics.json)).toContain('Sani Yusuf – out');

      // Sani sees their own leave, not other people's.
      const saniMe = await h.api('GET', '/api/integrations/me', {
        token: tokens['sani.yusuf'],
      });
      const saniFeed = await h.api(
        'GET',
        new URL(
          saniMe.data.feeds.find(
            (f: { kind: string }) => f.kind === 'whos_out',
          ).url,
        ).pathname,
      );
      expect(String(saniFeed.json)).toContain('Sani Yusuf – out');

      const reset = await h.api(
        'POST',
        '/api/integrations/feeds/whos_out/reset',
        {
          token: tokens['chidi.nwosu'],
        },
      );
      expect(reset.status).toBeLessThan(300);
      expect((await h.api('GET', path)).status).toBe(404);
      expect(
        (await h.api('GET', new URL(reset.data.url).pathname)).status,
      ).toBe(200);

      await h.api('PATCH', '/api/integrations/settings/calendar_feeds', {
        token: hrToken,
        body: { enabled: false },
      });
      expect(
        (await h.api('GET', new URL(reset.data.url).pathname)).status,
      ).toBe(404);
    });
  });

  describe('interviews', () => {
    it("go on the scheduler's calendar with a Meet link", async () => {
      await connectGoogle('ifeoma.nnaji');
      const [job] = await h.sql<{ id: string }>(
        `insert into job_postings (company_id, created_by, title, job_type, employment_type)
         values ($1, $2, 'Driver', 'onsite', 'permanent') returning id`,
        [companyId, userIds['ifeoma.nnaji']],
      );
      const [candidate] = await h.sql<{ id: string }>(
        `insert into candidates (full_name, email) values ('Ada Obi', $1) returning id`,
        [`ada.${run}@example.com`],
      );
      const [application] = await h.sql<{ id: string }>(
        `insert into applications (job_id, candidate_id) values ($1, $2) returning id`,
        [job.id, candidate.id],
      );

      const interviews = h.get(InterviewsService);
      const scheduler = {
        id: userIds['ifeoma.nnaji'],
        companyId,
      } as User;
      const result = await interviews.scheduleInterview(
        {
          applicationId: application.id,
          stage: 'onsite' as never,
          scheduledFor: new Date(Date.now() + 2 * 86_400_000).toISOString(),
          durationMins: 60,
          interviewerIds: [userIds['chidi.nwosu']],
          scorecardTemplateId: undefined as never,
          mode: 'virtual',
        },
        scheduler,
      );
      expect(result.calendar).toEqual({
        result: 'synced',
        provider: 'google_calendar',
      });
      // Google invites the candidate, so CentaHR doesn't email them as well.
      expect(result.candidateTold).toBe('calendar');
      expect(result.meetingLink).toMatch(/^https:\/\/meet\.google\.com\//);
      const entry = created[created.length - 1];
      expect(entry.title).toBe('Onsite interview: Ada Obi (Driver)');
      expect(entry.attendees.map((a) => a.email)).toEqual([
        `ada.${run}@example.com`,
        emailOf('chidi.nwosu'),
      ]);

      // Another company can't schedule against this application.
      await expect(
        interviews.scheduleInterview(
          {
            applicationId: application.id,
            stage: 'onsite' as never,
            scheduledFor: new Date().toISOString(),
            durationMins: 30,
            interviewerIds: [],
            scorecardTemplateId: undefined as never,
          },
          {
            id: userIds.hr,
            companyId: '00000000-0000-0000-0000-000000000000',
          } as User,
        ),
      ).rejects.toThrow('Application not found');
    });

    it('send candidate email from CentaHR with the recruiter as reply-to', async () => {
      const [candidate] = await h.sql<{ id: string }>(
        `select id from candidates where email = $1`,
        [`ada.${run}@example.com`],
      );
      const sent = await h.api(
        'POST',
        `/api/candidates/${candidate.id}/messages`,
        {
          token: tokens['ifeoma.nnaji'],
          body: {
            subject: 'Your interview',
            body: 'Hi Ada,\n\nSee you Thursday.',
          },
        },
      );
      expect(sent.status).toBeLessThan(300);
      const [email] = await h.emailsTo(
        `ada.${run}@example.com`,
        /^Your interview$/,
      );
      expect(email).toMatchObject({ replyTo: emailOf('ifeoma.nnaji') });
      expect(String((email as { from?: string }).from)).toContain(
        'Ifeoma Nnaji',
      );

      const list = await h.api(
        'GET',
        `/api/candidates/${candidate.id}/messages`,
        {
          token: tokens['ifeoma.nnaji'],
        },
      );
      expect(list.status).toBe(200);
      expect(list.json[0]).toMatchObject({
        subject: 'Your interview',
        status: 'sent',
      });
    });
  });

  describe('availability', () => {
    it('shows busy times from connected calendars, and unknown otherwise', async () => {
      const start = new Date(Date.now() + 86_400_000);
      const end = new Date(start.getTime() + 3600_000);
      busy.mockImplementation(async (token) =>
        token === 'access-chidi.nwosu'
          ? [{ start, end: new Date(start.getTime() + 1800_000) }]
          : [],
      );
      const res = await h.api(
        'POST',
        '/api/integrations/calendar/availability',
        {
          token: tokens['ifeoma.nnaji'],
          body: {
            userIds: [
              userIds['chidi.nwosu'],
              userIds['sani.yusuf'],
              userIds.hr,
            ],
            start: start.toISOString(),
            end: end.toISOString(),
          },
        },
      );
      expect(res.status).toBe(200);
      const byUser = Object.fromEntries(
        res.data.map((a: { userId: string; status: string }) => [
          a.userId,
          a.status,
        ]),
      );
      expect(byUser).toEqual({
        [userIds['chidi.nwosu']]: 'busy',
        [userIds['sani.yusuf']]: 'free',
        [userIds.hr]: 'unknown',
      });

      // From an employee picker: by employee record.
      const byEmployee = await h.api(
        'POST',
        '/api/integrations/calendar/availability',
        {
          token: tokens['chidi.nwosu'],
          body: {
            employeeIds: [ids['sani.yusuf']],
            start: start.toISOString(),
            end: end.toISOString(),
          },
        },
      );
      expect(byEmployee.data).toEqual([
        expect.objectContaining({
          employeeId: ids['sani.yusuf'],
          status: 'free',
        }),
      ]);
    });
  });

  describe('Slack', () => {
    it('installs for the company and lists channels to choose from', async () => {
      const start = await h.api('GET', '/api/integrations/slack/connect', {
        token: hrToken,
      });
      expect(start.status).toBe(200);
      const state = new URL(start.data.url).searchParams.get('state')!;
      const callback = await h.api(
        'GET',
        `/api/integrations/slack/callback?code=ok&state=${encodeURIComponent(state)}`,
      );
      expect(callback.status).toBe(200);
      const page = await h.api('GET', '/api/integrations', { token: hrToken });
      expect(page.data.slack).toMatchObject({
        accountLabel: 'Acme Slack',
        status: 'active',
      });

      const channels = await h.api('GET', '/api/integrations/slack/channels', {
        token: hrToken,
      });
      expect(channels.data).toEqual([
        { id: 'C1', name: 'general', isPrivate: false },
      ]);
      await h.api('PATCH', '/api/integrations/settings/slack', {
        token: hrToken,
        body: { channelId: 'C1', channelName: 'general' },
      });
      const test = await h.api('POST', '/api/integrations/slack/test', {
        token: hrToken,
      });
      expect(test.status).toBeLessThan(300);
      expect(slackPost).toHaveBeenLastCalledWith(
        'xoxb-test',
        'C1',
        expect.anything(),
      );
    });

    it('posts announcements to the channel', async () => {
      const category = await h.api('POST', '/api/announcement/category', {
        token: hrToken,
        body: { name: `General ${run}` },
      });
      expect(category.status).toBeLessThan(300);
      const posts = slackPost.mock.calls.length;
      const res = await h.api('POST', '/api/announcement', {
        token: hrToken,
        body: {
          title: `Office party ${run}`,
          body: '<p>Friday at <b>5</b></p>',
          categoryId: category.data.id,
        },
      });
      expect(res.status).toBeLessThan(300);
      const call = await until(() =>
        slackPost.mock.calls
          .slice(posts)
          .find(
            ([, channel, message]) =>
              channel === 'C1' && message.text.includes('Office party'),
          ),
      );
      expect(call[2].text).toContain('Friday at 5');
    });

    it("messages people their notifications, unless they've turned it off", async () => {
      const slack = h.get(SlackNotificationsService);
      const notice = {
        employeeId: ids['sani.yusuf'],
        title: 'Leave approved',
        body: 'Your leave was approved.',
        type: 'leave',
        url: 'http://portal.test/ess/leave',
      };
      await slack.directMessage(notice);
      expect(slackPost).toHaveBeenLastCalledWith(
        'xoxb-test',
        `U-${emailOf('sani.yusuf')}`,
        expect.objectContaining({
          text: 'Leave approved: Your leave was approved.',
        }),
      );

      // A notification naming only an app screen still gets its page.
      await slack.directMessage({
        employeeId: ids['sani.yusuf'],
        title: 'Leave request approved',
        body: 'Enjoy your time off.',
        type: 'message',
        route: '/screens/dashboard/leave/leave-history',
      });
      const blocks = slackPost.mock.calls[slackPost.mock.calls.length - 1][2]
        .blocks as { elements?: { url?: string }[] }[];
      expect(blocks[1].elements?.[0].url).toBe('http://portal.test/ess/leave');

      const off = await h.api('PATCH', '/api/integrations/me/preferences', {
        token: tokens['sani.yusuf'],
        body: { slackDirectMessages: false },
      });
      expect(off.data.slack.mine).toBe(false);
      const posts = slackPost.mock.calls.length;
      await slack.directMessage(notice);
      expect(slackPost.mock.calls.length).toBe(posts);
    });

    it("posts who's out today", async () => {
      const posted = await h.get(SlackNotificationsService).whosOut(companyId);
      expect(posted).toBe(true);
      expect(slackPost).toHaveBeenLastCalledWith(
        'xoxb-test',
        'C1',
        expect.objectContaining({
          text: expect.stringContaining('Sani Yusuf'),
        }),
      );
    });

    it('disconnects', async () => {
      const res = await h.api('DELETE', '/api/integrations/slack', {
        token: hrToken,
      });
      expect(res.status).toBeLessThan(300);
      expect(slackRevoke).toHaveBeenCalled();
      const page = await h.api('GET', '/api/integrations', { token: hrToken });
      expect(page.data.slack).toBeNull();
    });
  });

  it('disconnecting a calendar tells Google to forget CentaHR', async () => {
    const res = await h.api(
      'DELETE',
      '/api/integrations/calendar/google_calendar',
      {
        token: tokens['sani.yusuf'],
      },
    );
    expect(res.status).toBeLessThan(300);
    expect(revoke).toHaveBeenCalledWith('refresh-sani.yusuf');
    const rows = await h.sql(
      `select 1 from integration_connections where user_id = $1`,
      [userIds['sani.yusuf']],
    );
    expect(rows).toHaveLength(0);
  });
});
