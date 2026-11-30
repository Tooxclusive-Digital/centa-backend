import type { CalendarFeature, CalendarSourceKind } from '../integration-keys';

export type Attendee = { email: string; name?: string };

/**
 * One event a CentaHR record wants on one person's calendar. Times are
 * instants; all-day entries use `allDay` with dates in the entry's zone.
 */
export type CalendarEntry = {
  /** Whose calendar it goes on. */
  ownerUserId: string;
  companyId: string;
  title: string;
  description: string;
  timeZone: string;
  /** Timed events. */
  start?: Date;
  end?: Date;
  /** All-day events: YYYY-MM-DD, end inclusive. */
  allDay?: { startDate: string; endDate: string };
  attendees: Attendee[];
  /** Add a Google Meet or Teams link. */
  conference: boolean;
  /** Out of office: declines meetings in that time where supported. */
  outOfOffice?: { message: string; partOfDay?: 'AM' | 'PM' | null };
  /** A link back to the record in CentaHR. */
  url?: string;
};

/** What a provider returns for an event it wrote or read. */
export type ProviderEvent = {
  id: string;
  meetingLink: string | null;
  cancelled: boolean;
  start: Date | null;
  end: Date | null;
};

export type BusyBlock = { start: Date; end: Date };

/** The calendar operations a provider (Google, Outlook) offers. */
export interface CalendarApi {
  createEvent(
    accessToken: string,
    calendarId: string,
    entry: CalendarEntry,
  ): Promise<ProviderEvent>;
  updateEvent(
    accessToken: string,
    calendarId: string,
    eventId: string,
    entry: CalendarEntry,
  ): Promise<ProviderEvent>;
  /** Removes it; an event already gone counts as removed. */
  deleteEvent(
    accessToken: string,
    calendarId: string,
    eventId: string,
  ): Promise<void>;
  /** Null when the event no longer exists. */
  getEvent(
    accessToken: string,
    calendarId: string,
    eventId: string,
  ): Promise<ProviderEvent | null>;
  /** The account's own busy times. */
  busy(accessToken: string, from: Date, to: Date): Promise<BusyBlock[]>;
}

/** A change made in someone's calendar to an event CentaHR wrote. */
export type ExternalChange =
  | { kind: 'cancelled' }
  | { kind: 'moved'; start: Date; end: Date };

/**
 * A CentaHR feature whose records go on calendars. Each feature module
 * registers one with CalendarSyncService, so this module never imports
 * the features.
 */
export interface CalendarSource {
  kind: CalendarSourceKind;
  feature: CalendarFeature;
  /**
   * The events this record should have right now, one per calendar. Empty
   * when it should have none (cancelled, rejected, deleted).
   */
  entries(sourceId: string): Promise<CalendarEntry[]>;
  /**
   * This person's upcoming records, put on their calendar when they
   * connect one (so it isn't only new bookings that appear).
   */
  upcomingFor?(userId: string): Promise<string[]>;
  /** The organiser moved or cancelled it in their own calendar. */
  onExternalChange?(
    sourceId: string,
    change: ExternalChange,
    actorUserId: string,
  ): Promise<void>;
}

/** How a record ended up on one person's calendar. */
export type SyncOutcome = {
  ownerUserId: string;
  /** synced: on their calendar; skipped: not connected or switched off. */
  result: 'synced' | 'skipped' | 'failed';
  provider?: string;
  meetingLink?: string | null;
  error?: string;
  /** The calendar needs signing in again; retrying won't help. */
  reconnect?: boolean;
};
