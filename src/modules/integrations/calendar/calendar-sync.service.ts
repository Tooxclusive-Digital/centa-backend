import { InjectQueue } from '@nestjs/bullmq';
import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Queue } from 'bullmq';
import { createHash } from 'crypto';
import { and, eq, gte, sql } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';

import {
  ConnectionsService,
  type Connection,
} from '../connections/connections.service';
import {
  CALENDAR_PROVIDERS,
  type CalendarProvider,
  type CalendarSourceKind,
} from '../integration-keys';
import { IntegrationsConfig } from '../integrations.config';
import { GoogleCalendarClient } from '../providers/google/google-calendar.client';
import { GoogleWorkspaceDelegation } from '../providers/google/google-workspace';
import { MicrosoftCalendarClient } from '../providers/microsoft/microsoft-calendar.client';
import { isGone, ProviderError } from '../providers/provider-error';
import { calendarEventLinks } from '../schema/integrations.schema';
import { CompanyIntegrationsService } from '../settings/company-integrations.service';
import type {
  CalendarApi,
  CalendarEntry,
  CalendarSource,
  ExternalChange,
  SyncOutcome,
} from './calendar.types';

export const CALENDAR_SYNC_QUEUE = 'calendarSync';

type Link = typeof calendarEventLinks.$inferSelect;

/** Where an entry gets written: a personal connection or Workspace delegation. */
type Target = {
  provider: CalendarProvider;
  connection: Connection | null;
  token: string;
};

export type SyncResult = {
  outcomes: SyncOutcome[];
  /** People whose calendar event was taken away. */
  removed: string[];
};

/** Changes that matter to the event; anything else is left alone. */
export function entryHash(entry: CalendarEntry) {
  return createHash('sha256')
    .update(
      JSON.stringify({
        t: entry.title,
        d: entry.description,
        z: entry.timeZone,
        s: entry.start?.toISOString() ?? null,
        e: entry.end?.toISOString() ?? null,
        a: entry.allDay ?? null,
        p: entry.attendees.map((a) => a.email.toLowerCase()).sort(),
        c: entry.conference,
        o: entry.outOfOffice ?? null,
        u: entry.url ?? null,
      }),
    )
    .digest('hex');
}

/**
 * Keeps CentaHR records and calendar events in step. A record's events are
 * whatever its source says they should be right now: syncing creates,
 * updates or removes events to match, so it's safe to run any number of
 * times. A change made in the calendar comes back through checkConnection.
 */
@Injectable()
export class CalendarSyncService {
  private readonly logger = new Logger(CalendarSyncService.name);
  private readonly sources = new Map<CalendarSourceKind, CalendarSource>();

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly connections: ConnectionsService,
    private readonly settings: CompanyIntegrationsService,
    private readonly config: IntegrationsConfig,
    private readonly google: GoogleCalendarClient,
    private readonly microsoft: MicrosoftCalendarClient,
    private readonly workspace: GoogleWorkspaceDelegation,
    @InjectQueue(CALENDAR_SYNC_QUEUE) private readonly queue: Queue,
  ) {}

  register(source: CalendarSource) {
    this.sources.set(source.kind, source);
  }

  api(provider: string): CalendarApi {
    return provider === 'microsoft_calendar' ? this.microsoft : this.google;
  }

  // ------------------------------------------------------------- forward

  /** Brings a record's calendar events in line with the record. */
  async sync(kind: CalendarSourceKind, sourceId: string): Promise<SyncResult> {
    const source = this.sources.get(kind);
    if (!source) return { outcomes: [], removed: [] };

    return this.db.transaction(async (transaction) => {
      const tx = transaction as unknown as db;
      // One sync per record at a time, so two can't both create an event.
      await tx.execute(
        sql`SELECT pg_advisory_xact_lock(hashtext(${`calendar:${kind}:${sourceId}`}))`,
      );
      const entries = await source.entries(sourceId);
      const links = await tx
        .select()
        .from(calendarEventLinks)
        .where(
          and(
            eq(calendarEventLinks.sourceType, kind),
            eq(calendarEventLinks.sourceId, sourceId),
          ),
        )
        .execute();

      const outcomes: SyncOutcome[] = [];
      for (const entry of entries) {
        const link = links.find((l) => l.userId === entry.ownerUserId) ?? null;
        outcomes.push(await this.syncEntry(tx, source, sourceId, entry, link));
      }

      const wanted = new Set(entries.map((e) => e.ownerUserId));
      const removed: string[] = [];
      for (const link of links.filter((l) => !wanted.has(l.userId))) {
        if (await this.removeLink(tx, link)) removed.push(link.userId);
      }
      return { outcomes, removed };
    });
  }

  /**
   * Syncs now, and queues a retry if a calendar was unreachable. For hooks
   * that already run in the background.
   */
  async syncSoon(kind: CalendarSourceKind, sourceId: string) {
    try {
      const result = await this.sync(kind, sourceId);
      if (result.outcomes.some((o) => o.result === 'failed' && !o.reconnect)) {
        await this.enqueue(kind, sourceId, 30_000);
      }
      return result;
    } catch (error) {
      this.logger.error(`Calendar sync for ${kind} ${sourceId} failed`, error);
      await this.enqueue(kind, sourceId, 30_000);
      return { outcomes: [], removed: [] } as SyncResult;
    }
  }

  /** Queues a sync with retries; never throws. */
  async enqueue(kind: CalendarSourceKind, sourceId: string, delay = 0) {
    try {
      await this.queue.add(
        'sync',
        { kind, sourceId },
        {
          delay,
          attempts: 5,
          backoff: { type: 'exponential', delay: 30_000 },
          removeOnComplete: true,
          removeOnFail: 200,
        },
      );
    } catch (error) {
      this.logger.error(`Queueing calendar sync for ${kind} failed`, error);
    }
  }

  private async syncEntry(
    tx: db,
    source: CalendarSource,
    sourceId: string,
    entry: CalendarEntry,
    link: Link | null,
  ): Promise<SyncOutcome> {
    const base = { ownerUserId: entry.ownerUserId };
    let target: Target | null;
    try {
      target = await this.targetFor(entry, source, link);
    } catch (error) {
      return {
        ...base,
        result: 'failed',
        error: (error as Error).message,
        reconnect: error instanceof ProviderError && error.reconnect,
      };
    }

    if (!target) {
      // Switched off or disconnected: stop writing, and leave what's already
      // on the calendar (deleting it would send attendees a cancellation).
      return { ...base, result: 'skipped' };
    }

    const hash = entryHash(entry);
    if (link && link.provider === target.provider && link.syncedHash === hash) {
      return {
        ...base,
        result: 'synced',
        provider: target.provider,
        meetingLink: link.meetingLink,
      };
    }

    const api = this.api(target.provider);
    try {
      let event =
        link && link.provider === target.provider
          ? await api
              .updateEvent(
                target.token,
                link.externalCalendarId,
                link.externalEventId,
                entry,
              )
              .catch(async (error) => {
                // Deleted from the calendar by hand: put it back.
                if (isGone(error)) return null;
                throw error;
              })
          : null;
      if (!event) {
        if (link && link.provider !== target.provider) {
          await this.removeLink(tx, link);
          link = null;
        }
        event = await api.createEvent(target.token, 'primary', entry);
      }

      const values = {
        connectionId: target.connection?.id ?? null,
        provider: target.provider,
        externalEventId: event.id,
        externalCalendarId: link?.externalCalendarId ?? 'primary',
        meetingLink: event.meetingLink ?? link?.meetingLink ?? null,
        syncedStart: event.start ?? entry.start ?? null,
        syncedEnd: event.end ?? entry.end ?? null,
        syncedHash: hash,
        lastSyncedAt: new Date(),
      };
      if (link) {
        await tx
          .update(calendarEventLinks)
          .set(values)
          .where(eq(calendarEventLinks.id, link.id))
          .execute();
      } else {
        await tx
          .insert(calendarEventLinks)
          .values({
            ...values,
            companyId: entry.companyId,
            sourceType: source.kind,
            sourceId,
            userId: entry.ownerUserId,
          })
          .execute();
      }
      if (target.connection)
        await this.connections.markSynced(target.connection.id);
      return {
        ...base,
        result: 'synced',
        provider: target.provider,
        meetingLink: values.meetingLink,
      };
    } catch (error) {
      await this.recordFailure(target.connection, error);
      return {
        ...base,
        result: 'failed',
        provider: target.provider,
        error: (error as Error).message,
        reconnect: error instanceof ProviderError && error.reconnect,
      };
    }
  }

  private async recordFailure(connection: Connection | null, error: unknown) {
    const message = (error as Error)?.message ?? String(error);
    this.logger.warn(`Calendar write failed: ${message}`);
    if (!connection) return;
    if (error instanceof ProviderError && error.reconnect) {
      await this.connections.markNeedsReconnect(connection, message);
    } else {
      await this.connections.markError(connection.id, message);
    }
  }

  /** Deletes our event (best effort) and forgets it. True if it was ours to remove. */
  private async removeLink(tx: db, link: Link) {
    try {
      const target = await this.targetForLink(link);
      if (target) {
        await this.api(link.provider).deleteEvent(
          target.token,
          link.externalCalendarId,
          link.externalEventId,
        );
      }
    } catch (error) {
      this.logger.warn(
        `Removing calendar event ${link.externalEventId} failed: ${(error as Error).message}`,
      );
    }
    await tx
      .delete(calendarEventLinks)
      .where(eq(calendarEventLinks.id, link.id))
      .execute();
    return true;
  }

  // ------------------------------------------------------------- targets

  private async allowedProviders(companyId: string, source: CalendarSource) {
    const out: CalendarProvider[] = [];
    for (const provider of CALENDAR_PROVIDERS) {
      if (
        this.config.calendarApp(provider) &&
        (await this.settings.calendarAllows(
          companyId,
          provider,
          source.feature,
        ))
      ) {
        out.push(provider);
      }
    }
    return out;
  }

  private async targetFor(
    entry: CalendarEntry,
    source: CalendarSource,
    link: Link | null,
  ): Promise<Target | null> {
    const allowed = await this.allowedProviders(entry.companyId, source);

    // Keep writing where the event already is, while that's still allowed.
    if (link?.connectionId) {
      const connection = await this.connections.byId(link.connectionId);
      if (
        connection &&
        connection.status === 'active' &&
        allowed.includes(connection.provider as CalendarProvider)
      ) {
        return {
          provider: connection.provider as CalendarProvider,
          connection,
          token: await this.connections.accessToken(connection),
        };
      }
    }

    const connection = await this.connections.calendarFor(
      entry.ownerUserId,
      allowed,
    );
    if (connection) {
      return {
        provider: connection.provider as CalendarProvider,
        connection,
        token: await this.connections.accessToken(connection),
      };
    }

    if (source.kind === 'leave') {
      const token = await this.delegatedToken(
        entry.companyId,
        entry.ownerUserId,
      );
      if (token)
        return { provider: 'google_calendar', connection: null, token };
    }
    return null;
  }

  /** How to reach an existing event, to change or delete it. */
  private async targetForLink(link: Link): Promise<Target | null> {
    if (link.connectionId) {
      const connection = await this.connections.byId(link.connectionId);
      if (!connection || connection.status !== 'active') return null;
      return {
        provider: connection.provider as CalendarProvider,
        connection,
        token: await this.connections.accessToken(connection),
      };
    }
    const token = await this.delegatedToken(link.companyId, link.userId);
    return token
      ? { provider: 'google_calendar', connection: null, token }
      : null;
  }

  /**
   * A token acting as this person through the company's Google Workspace
   * delegation, when an admin set it up and their email is in the domain.
   */
  async delegatedToken(companyId: string, userId: string) {
    const account = this.config.workspaceServiceAccount;
    if (!account) return null;
    const workspace = await this.settings.get(companyId, 'google_workspace');
    if (!workspace.outOfOffice || !workspace.verifiedAt || !workspace.domain) {
      return null;
    }
    if (
      !(await this.settings.calendarAllows(
        companyId,
        'google_workspace',
        'leave',
      ))
    ) {
      return null;
    }
    const email = await this.workEmail(userId, workspace.domain);
    if (!email) return null;
    return this.workspace.accessTokenFor(account, email);
  }

  /** The person's address in the company's domain, from their user or employee record. */
  private async workEmail(userId: string, domain: string) {
    const [row] = await this.db
      .select({ userEmail: users.email, employeeEmail: employees.email })
      .from(users)
      .leftJoin(employees, eq(employees.userId, users.id))
      .where(eq(users.id, userId))
      .limit(1)
      .execute();
    const suffix = `@${domain.toLowerCase()}`;
    return (
      [row?.employeeEmail, row?.userEmail].find((email) =>
        email?.toLowerCase().endsWith(suffix),
      ) ?? null
    );
  }

  // ------------------------------------------------------------- reverse

  /**
   * Looks at this connection's upcoming events and passes moves and
   * cancellations made in the calendar back to their records. Run on a
   * calendar's change notification, and every half hour as a fallback.
   */
  async checkConnection(connectionId: string) {
    const connection = await this.connections.byId(connectionId);
    if (!connection || connection.status !== 'active') return { changed: 0 };
    const links = await this.db
      .select()
      .from(calendarEventLinks)
      .where(
        and(
          eq(calendarEventLinks.connectionId, connectionId),
          gte(
            calendarEventLinks.syncedStart,
            new Date(Date.now() - 86_400_000),
          ),
        ),
      )
      .execute();
    const watched = links.filter(
      (link) =>
        this.sources.get(link.sourceType as CalendarSourceKind)
          ?.onExternalChange,
    );
    if (!watched.length) return { changed: 0 };

    let token: string;
    try {
      token = await this.connections.accessToken(connection);
    } catch {
      return { changed: 0 };
    }
    const api = this.api(connection.provider);
    let changed = 0;
    for (const link of watched) {
      try {
        const event = await api.getEvent(
          token,
          link.externalCalendarId,
          link.externalEventId,
        );
        const change = describeChange(link, event);
        if (!change) continue;
        changed++;
        await this.applyExternalChange(link, change);
      } catch (error) {
        this.logger.warn(
          `Checking event ${link.externalEventId} failed: ${(error as Error).message}`,
        );
      }
    }
    await this.connections.markSynced(connectionId);
    return { changed };
  }

  private async applyExternalChange(link: Link, change: ExternalChange) {
    const source = this.sources.get(link.sourceType as CalendarSourceKind);
    if (!source?.onExternalChange) return;
    if (change.kind === 'cancelled') {
      await this.db
        .delete(calendarEventLinks)
        .where(eq(calendarEventLinks.id, link.id))
        .execute();
    } else {
      await this.db
        .update(calendarEventLinks)
        .set({
          syncedStart: change.start,
          syncedEnd: change.end,
          syncedHash: null,
        })
        .where(eq(calendarEventLinks.id, link.id))
        .execute();
    }
    await source.onExternalChange(link.sourceId, change, link.userId);
    if (change.kind === 'moved') {
      // Remember what the calendar now says, so the next sync doesn't
      // send everyone an update they already have.
      const entries = await source.entries(link.sourceId);
      const mine = entries.find((e) => e.ownerUserId === link.userId);
      if (mine) {
        await this.db
          .update(calendarEventLinks)
          .set({ syncedHash: entryHash(mine), lastSyncedAt: new Date() })
          .where(eq(calendarEventLinks.id, link.id))
          .execute();
      }
    }
  }

  async queueCheck(connectionId: string) {
    try {
      // The same job ID while one waits: a burst of notifications runs once.
      await this.queue.add(
        'check',
        { connectionId },
        {
          jobId: `check-${connectionId}`,
          delay: 5_000,
          attempts: 3,
          backoff: { type: 'exponential', delay: 30_000 },
          removeOnComplete: true,
          removeOnFail: 100,
        },
      );
    } catch (error) {
      this.logger.error('Queueing a calendar check failed', error);
    }
  }

  /** After someone connects a calendar: their upcoming records, queued. */
  async backfill(userId: string) {
    for (const source of this.sources.values()) {
      if (!source.upcomingFor) continue;
      try {
        for (const id of await source.upcomingFor(userId)) {
          await this.enqueue(source.kind, id);
        }
      } catch (error) {
        this.logger.warn(`Backfilling ${source.kind} failed: ${error}`);
      }
    }
  }

  /** Links of a record, for showing where it is (e.g. the meeting link). */
  async linksFor(kind: CalendarSourceKind, sourceId: string) {
    return this.db
      .select()
      .from(calendarEventLinks)
      .where(
        and(
          eq(calendarEventLinks.sourceType, kind),
          eq(calendarEventLinks.sourceId, sourceId),
        ),
      )
      .execute();
  }
}

/** What changed in the calendar since CentaHR last wrote, if anything. */
export function describeChange(
  link: Pick<Link, 'syncedStart' | 'syncedEnd'>,
  event: { cancelled: boolean; start: Date | null; end: Date | null } | null,
): ExternalChange | null {
  if (!event || event.cancelled) return { kind: 'cancelled' };
  if (!event.start || !event.end || !link.syncedStart) return null;
  const moved =
    Math.abs(event.start.getTime() - link.syncedStart.getTime()) > 60_000 ||
    (link.syncedEnd &&
      Math.abs(event.end.getTime() - link.syncedEnd.getTime()) > 60_000);
  return moved ? { kind: 'moved', start: event.start, end: event.end } : null;
}
