import { Injectable } from '@nestjs/common';
import axios, { type AxiosRequestConfig } from 'axios';
import { randomUUID } from 'crypto';

import { addDays, localSpan } from '../../calendar/calendar-time';
import type {
  BusyBlock,
  CalendarApi,
  CalendarEntry,
  ProviderEvent,
} from '../../calendar/calendar.types';
import { isGone, providerError, ProviderError } from '../provider-error';

const BASE = 'https://www.googleapis.com/calendar/v3';

type GoogleEvent = {
  id: string;
  status?: string;
  hangoutLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  transparency?: string;
  eventType?: string;
  attendees?: { self?: boolean; responseStatus?: string }[];
  conferenceData?: {
    entryPoints?: { entryPointType?: string; uri?: string }[];
  };
};

const description = (entry: CalendarEntry) =>
  [entry.description, entry.url ? `Open in CentaHR: ${entry.url}` : null]
    .filter(Boolean)
    .join('\n\n');

/** The event body Google expects. Out of office, all-day or timed. */
export function googleEventBody(
  entry: CalendarEntry,
  opts: { create: boolean; outOfOffice: boolean },
): Record<string, unknown> {
  const body: Record<string, unknown> = {
    summary: entry.title,
    description: description(entry),
    ...(entry.url ? { source: { title: 'CentaHR', url: entry.url } } : {}),
  };

  if (entry.allDay && entry.outOfOffice && opts.outOfOffice) {
    const span = localSpan({
      ...entry.allDay,
      partOfDay: entry.outOfOffice.partOfDay,
    });
    return {
      ...body,
      eventType: 'outOfOffice',
      transparency: 'opaque',
      start: { dateTime: span.start, timeZone: entry.timeZone },
      end: { dateTime: span.end, timeZone: entry.timeZone },
      outOfOfficeProperties: {
        autoDeclineMode: 'declineAllConflictingInvitations',
        declineMessage: entry.outOfOffice.message,
      },
    };
  }

  if (entry.allDay) {
    body.start = { date: entry.allDay.startDate };
    body.end = { date: addDays(entry.allDay.endDate, 1) };
    body.transparency = entry.outOfOffice ? 'opaque' : 'transparent';
  } else {
    body.start = {
      dateTime: entry.start!.toISOString(),
      timeZone: entry.timeZone,
    };
    body.end = { dateTime: entry.end!.toISOString(), timeZone: entry.timeZone };
  }

  if (entry.attendees.length) {
    body.attendees = entry.attendees.map((a) => ({
      email: a.email,
      ...(a.name ? { displayName: a.name } : {}),
    }));
  }
  if (entry.conference && opts.create) {
    body.conferenceData = {
      createRequest: {
        requestId: randomUUID(),
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    };
  }
  return body;
}

const toEvent = (data: GoogleEvent): ProviderEvent => ({
  id: data.id,
  meetingLink:
    data.hangoutLink ??
    data.conferenceData?.entryPoints?.find((e) => e.entryPointType === 'video')
      ?.uri ??
    null,
  cancelled: data.status === 'cancelled',
  start: data.start?.dateTime
    ? new Date(data.start.dateTime)
    : data.start?.date
      ? new Date(`${data.start.date}T00:00:00Z`)
      : null,
  end: data.end?.dateTime
    ? new Date(data.end.dateTime)
    : data.end?.date
      ? new Date(`${data.end.date}T00:00:00Z`)
      : null,
});

/** Google refuses out-of-office events on personal (non-Workspace) accounts. */
const outOfOfficeRefused = (error: unknown) =>
  error instanceof ProviderError && error.status === 400;

@Injectable()
export class GoogleCalendarClient implements CalendarApi {
  private async call<T>(
    accessToken: string,
    what: string,
    config: AxiosRequestConfig,
  ): Promise<T> {
    try {
      const { data } = await axios.request<T>({
        ...config,
        baseURL: BASE,
        timeout: 20_000,
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      return data;
    } catch (error) {
      throw providerError(error, what);
    }
  }

  private path(calendarId: string, eventId?: string) {
    const base = `/calendars/${encodeURIComponent(calendarId)}/events`;
    return eventId ? `${base}/${encodeURIComponent(eventId)}` : base;
  }

  async createEvent(token: string, calendarId: string, entry: CalendarEntry) {
    const send = (outOfOffice: boolean) =>
      this.call<GoogleEvent>(token, 'Google Calendar: create event', {
        method: 'POST',
        url: this.path(calendarId),
        params: { conferenceDataVersion: 1, sendUpdates: 'all' },
        data: googleEventBody(entry, { create: true, outOfOffice }),
      });
    try {
      return toEvent(await send(Boolean(entry.outOfOffice)));
    } catch (error) {
      if (entry.outOfOffice && outOfOfficeRefused(error)) {
        return toEvent(await send(false));
      }
      throw error;
    }
  }

  async updateEvent(
    token: string,
    calendarId: string,
    eventId: string,
    entry: CalendarEntry,
  ) {
    const send = (outOfOffice: boolean) =>
      this.call<GoogleEvent>(token, 'Google Calendar: update event', {
        method: 'PATCH',
        url: this.path(calendarId, eventId),
        params: { conferenceDataVersion: 1, sendUpdates: 'all' },
        data: googleEventBody(entry, { create: false, outOfOffice }),
      });
    try {
      return toEvent(await send(Boolean(entry.outOfOffice)));
    } catch (error) {
      if (entry.outOfOffice && outOfOfficeRefused(error)) {
        return toEvent(await send(false));
      }
      throw error;
    }
  }

  async deleteEvent(token: string, calendarId: string, eventId: string) {
    try {
      await this.call(token, 'Google Calendar: delete event', {
        method: 'DELETE',
        url: this.path(calendarId, eventId),
        params: { sendUpdates: 'all' },
      });
    } catch (error) {
      if (!isGone(error)) throw error;
    }
  }

  async getEvent(token: string, calendarId: string, eventId: string) {
    try {
      const data = await this.call<GoogleEvent>(
        token,
        'Google Calendar: read event',
        { method: 'GET', url: this.path(calendarId, eventId) },
      );
      return toEvent(data);
    } catch (error) {
      if (isGone(error)) return null;
      throw error;
    }
  }

  /** Busy times on the primary calendar, from its own events. */
  async busy(token: string, from: Date, to: Date): Promise<BusyBlock[]> {
    const data = await this.call<{ items?: GoogleEvent[] }>(
      token,
      'Google Calendar: availability',
      {
        method: 'GET',
        url: this.path('primary'),
        params: {
          timeMin: from.toISOString(),
          timeMax: to.toISOString(),
          singleEvents: true,
          orderBy: 'startTime',
          maxResults: 250,
        },
      },
    );
    return (data.items ?? [])
      .filter(
        (event) =>
          event.status !== 'cancelled' &&
          event.transparency !== 'transparent' &&
          !event.attendees?.some(
            (a) => a.self && a.responseStatus === 'declined',
          ) &&
          // All-day entries are notes, unless they're time off.
          (Boolean(event.start?.dateTime) || event.eventType === 'outOfOffice'),
      )
      .map(toEvent)
      .filter((e): e is ProviderEvent & { start: Date; end: Date } =>
        Boolean(e.start && e.end),
      )
      .map((e) => ({ start: e.start, end: e.end }));
  }

  /**
   * Asks Google to call `address` when the primary calendar changes. The
   * channel lasts at most a week, so it's renewed before it runs out.
   */
  async watch(token: string, address: string, channelToken: string) {
    return this.call<{ id: string; resourceId: string; expiration?: string }>(
      token,
      'Google Calendar: watch',
      {
        method: 'POST',
        url: `${this.path('primary')}/watch`,
        data: {
          id: randomUUID(),
          type: 'web_hook',
          address,
          token: channelToken,
          params: { ttl: String(7 * 24 * 3600) },
        },
      },
    );
  }

  async stopWatch(token: string, channelId: string, resourceId: string) {
    try {
      await this.call(token, 'Google Calendar: stop watch', {
        method: 'POST',
        url: '/channels/stop',
        data: { id: channelId, resourceId },
      });
    } catch {
      // Expired or already stopped.
    }
  }
}
