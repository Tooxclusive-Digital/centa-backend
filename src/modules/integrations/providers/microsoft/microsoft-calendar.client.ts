import { Injectable } from '@nestjs/common';
import axios, { type AxiosRequestConfig } from 'axios';

import { addDays, localSpan } from '../../calendar/calendar-time';
import type {
  BusyBlock,
  CalendarApi,
  CalendarEntry,
  ProviderEvent,
} from '../../calendar/calendar.types';
import { zonedToUtc } from '../../calendar/zoned-time';
import { isGone, providerError, ProviderError } from '../provider-error';

const BASE = 'https://graph.microsoft.com/v1.0';

type GraphEvent = {
  id: string;
  isCancelled?: boolean;
  showAs?: string;
  isAllDay?: boolean;
  start?: { dateTime?: string; timeZone?: string };
  end?: { dateTime?: string; timeZone?: string };
  onlineMeeting?: { joinUrl?: string } | null;
  attendees?: unknown[];
};

/** Graph's UTC form: no offset, with timeZone "UTC" alongside. */
const utc = (date: Date) => ({
  dateTime: date.toISOString().replace(/Z$/, ''),
  timeZone: 'UTC',
});

const html = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');

export function graphEventBody(
  entry: CalendarEntry,
  opts: { create: boolean; onlineMeeting: boolean },
): Record<string, unknown> {
  const content = [
    html(entry.description),
    entry.url ? `<a href="${html(entry.url)}">Open in CentaHR</a>` : '',
  ]
    .filter(Boolean)
    .join('<br><br>');
  const body: Record<string, unknown> = {
    subject: entry.title,
    body: { contentType: 'HTML', content },
  };

  if (entry.allDay) {
    const part = entry.outOfOffice?.partOfDay;
    if (part === 'AM' || part === 'PM') {
      const span = localSpan({ ...entry.allDay, partOfDay: part });
      body.start = utc(zonedToUtc(span.start, entry.timeZone));
      body.end = utc(zonedToUtc(span.end, entry.timeZone));
      body.isAllDay = false;
    } else {
      body.isAllDay = true;
      body.start = {
        dateTime: `${entry.allDay.startDate}T00:00:00`,
        timeZone: 'UTC',
      };
      body.end = {
        dateTime: `${addDays(entry.allDay.endDate, 1)}T00:00:00`,
        timeZone: 'UTC',
      };
    }
    body.showAs = entry.outOfOffice ? 'oof' : 'free';
    body.isReminderOn = false;
  } else {
    body.start = utc(entry.start!);
    body.end = utc(entry.end!);
    body.showAs = 'busy';
  }

  if (entry.attendees.length && !entry.outOfOffice) {
    body.attendees = entry.attendees.map((a) => ({
      emailAddress: { address: a.email, ...(a.name ? { name: a.name } : {}) },
      type: 'required',
    }));
  }
  if (entry.conference && opts.create && opts.onlineMeeting) {
    body.isOnlineMeeting = true;
    body.onlineMeetingProvider = 'teamsForBusiness';
  }
  return body;
}

const parseUtc = (value?: { dateTime?: string }) =>
  value?.dateTime ? new Date(`${value.dateTime.replace(/Z$/, '')}Z`) : null;

const toEvent = (data: GraphEvent): ProviderEvent => ({
  id: data.id,
  meetingLink: data.onlineMeeting?.joinUrl ?? null,
  cancelled: Boolean(data.isCancelled),
  start: parseUtc(data.start),
  end: parseUtc(data.end),
});

/** Personal Microsoft accounts can't host Teams meetings. */
const onlineMeetingRefused = (error: unknown) =>
  error instanceof ProviderError && error.status === 400;

@Injectable()
export class MicrosoftCalendarClient implements CalendarApi {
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
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Prefer: 'outlook.timezone="UTC"',
        },
      });
      return data;
    } catch (error) {
      throw providerError(error, what);
    }
  }

  private path(calendarId: string, eventId?: string) {
    const base =
      calendarId === 'primary'
        ? '/me/events'
        : `/me/calendars/${encodeURIComponent(calendarId)}/events`;
    return eventId ? `/me/events/${encodeURIComponent(eventId)}` : base;
  }

  async createEvent(token: string, calendarId: string, entry: CalendarEntry) {
    const send = (onlineMeeting: boolean) =>
      this.call<GraphEvent>(token, 'Outlook: create event', {
        method: 'POST',
        url: this.path(calendarId),
        data: graphEventBody(entry, { create: true, onlineMeeting }),
      });
    try {
      return toEvent(await send(entry.conference));
    } catch (error) {
      if (entry.conference && onlineMeetingRefused(error)) {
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
    const data = await this.call<GraphEvent>(token, 'Outlook: update event', {
      method: 'PATCH',
      url: this.path(calendarId, eventId),
      data: graphEventBody(entry, { create: false, onlineMeeting: false }),
    });
    return toEvent(data);
  }

  async deleteEvent(token: string, calendarId: string, eventId: string) {
    try {
      // Cancelling tells attendees; it fails for events without any.
      await this.call(token, 'Outlook: cancel event', {
        method: 'POST',
        url: `${this.path(calendarId, eventId)}/cancel`,
        data: { comment: 'Cancelled in CentaHR' },
      });
      return;
    } catch (error) {
      if (isGone(error)) return;
    }
    try {
      await this.call(token, 'Outlook: delete event', {
        method: 'DELETE',
        url: this.path(calendarId, eventId),
      });
    } catch (error) {
      if (!isGone(error)) throw error;
    }
  }

  async getEvent(token: string, calendarId: string, eventId: string) {
    try {
      return toEvent(
        await this.call<GraphEvent>(token, 'Outlook: read event', {
          method: 'GET',
          url: this.path(calendarId, eventId),
        }),
      );
    } catch (error) {
      if (isGone(error)) return null;
      throw error;
    }
  }

  async busy(token: string, from: Date, to: Date): Promise<BusyBlock[]> {
    const data = await this.call<{ value?: GraphEvent[] }>(
      token,
      'Outlook: availability',
      {
        method: 'GET',
        url: '/me/calendarView',
        params: {
          startDateTime: from.toISOString(),
          endDateTime: to.toISOString(),
          $select: 'showAs,start,end,isCancelled,isAllDay',
          $top: 250,
        },
      },
    );
    return (data.value ?? [])
      .filter(
        (event) =>
          !event.isCancelled &&
          ['busy', 'oof', 'tentative'].includes(event.showAs ?? '') &&
          (!event.isAllDay || event.showAs === 'oof'),
      )
      .map(toEvent)
      .filter((e): e is ProviderEvent & { start: Date; end: Date } =>
        Boolean(e.start && e.end),
      )
      .map((e) => ({ start: e.start, end: e.end }));
  }

  /** Graph calls `notificationUrl` when events change; lasts under 3 days. */
  async subscribe(token: string, notificationUrl: string, clientState: string) {
    return this.call<{ id: string; expirationDateTime: string }>(
      token,
      'Outlook: subscribe',
      {
        method: 'POST',
        url: '/subscriptions',
        data: {
          changeType: 'updated,deleted',
          notificationUrl,
          resource: 'me/events',
          expirationDateTime: new Date(
            Date.now() + 2.5 * 24 * 3600 * 1000,
          ).toISOString(),
          clientState,
        },
      },
    );
  }

  async renew(token: string, subscriptionId: string) {
    return this.call<{ id: string; expirationDateTime: string }>(
      token,
      'Outlook: renew subscription',
      {
        method: 'PATCH',
        url: `/subscriptions/${encodeURIComponent(subscriptionId)}`,
        data: {
          expirationDateTime: new Date(
            Date.now() + 2.5 * 24 * 3600 * 1000,
          ).toISOString(),
        },
      },
    );
  }

  async unsubscribe(token: string, subscriptionId: string) {
    try {
      await this.call(token, 'Outlook: unsubscribe', {
        method: 'DELETE',
        url: `/subscriptions/${encodeURIComponent(subscriptionId)}`,
      });
    } catch {
      // Already expired.
    }
  }
}
