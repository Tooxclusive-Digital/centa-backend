import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import * as crypto from 'crypto';

import {
  ConnectionsService,
  type Connection,
} from '../connections/connections.service';
import { CALENDAR_PROVIDERS } from '../integration-keys';
import { IntegrationsConfig } from '../integrations.config';
import { GoogleCalendarClient } from '../providers/google/google-calendar.client';
import { MicrosoftCalendarClient } from '../providers/microsoft/microsoft-calendar.client';
import { CalendarSyncService } from './calendar-sync.service';
import { TrackJob } from 'src/common/jobs/track-job';

type GoogleWatch = { channelId: string; resourceId: string; expiresAt: string };
type MicrosoftSubscription = { id: string; expiresAt: string };

/**
 * Change notifications from people's calendars, so a meeting moved or
 * cancelled there updates CentaHR within seconds. Google and Microsoft
 * only call public https addresses; without one (local development) the
 * half-hourly check does the same job more slowly.
 */
@Injectable()
export class CalendarWatchService {
  private readonly logger = new Logger(CalendarWatchService.name);

  constructor(
    private readonly connections: ConnectionsService,
    private readonly config: IntegrationsConfig,
    private readonly google: GoogleCalendarClient,
    private readonly microsoft: MicrosoftCalendarClient,
    private readonly calendar: CalendarSyncService,
  ) {}

  /** `<connectionId>.<signature>`: proves a notification came from our own watch. */
  channelToken(connectionId: string) {
    const secret = this.config.stateSecret ?? '';
    const signature = crypto
      .createHmac('sha256', secret)
      .update(`watch:${connectionId}`)
      .digest('base64url');
    return `${connectionId}.${signature}`;
  }

  /** The connection a notification is for, if its token is genuine. */
  connectionFromToken(token: string | undefined): string | null {
    const [id] = (token ?? '').split('.');
    if (!id || !this.config.stateSecret) return null;
    const expected = Buffer.from(this.channelToken(id));
    const given = Buffer.from(token ?? '');
    return expected.length === given.length &&
      crypto.timingSafeEqual(expected, given)
      ? id
      : null;
  }

  private webhook(provider: 'google' | 'microsoft') {
    const base = this.config.publicApiUrl;
    if (!base?.startsWith('https://')) return null;
    return `${base}/api/integrations/webhooks/${provider}`;
  }

  /** Starts (or restarts) change notifications for a calendar connection. */
  async watch(connection: Connection) {
    try {
      await this.stop(connection);
      const token = await this.connections.accessToken(connection);
      if (connection.provider === 'google_calendar') {
        const address = this.webhook('google');
        if (!address) return;
        const channel = await this.google.watch(
          token,
          address,
          this.channelToken(connection.id),
        );
        await this.connections.setMetadata(connection.id, {
          googleWatch: {
            channelId: channel.id,
            resourceId: channel.resourceId,
            expiresAt: new Date(
              Number(channel.expiration ?? Date.now() + 7 * 86_400_000),
            ).toISOString(),
          } satisfies GoogleWatch,
        });
      } else if (connection.provider === 'microsoft_calendar') {
        const address = this.webhook('microsoft');
        if (!address) return;
        const subscription = await this.microsoft.subscribe(
          token,
          address,
          this.channelToken(connection.id),
        );
        await this.connections.setMetadata(connection.id, {
          microsoftSubscription: {
            id: subscription.id,
            expiresAt: subscription.expirationDateTime,
          } satisfies MicrosoftSubscription,
        });
      }
    } catch (error) {
      // Not fatal: the half-hourly check still picks up changes.
      this.logger.warn(
        `Watching ${connection.provider} ${connection.id} failed: ${(error as Error).message}`,
      );
    }
  }

  /** Stops notifications, before a disconnect or a renewal. */
  async stop(connection: Connection) {
    const meta = connection.metadata ?? {};
    try {
      const token = await this.connections.accessToken(connection);
      const watch = meta.googleWatch as GoogleWatch | undefined;
      if (watch)
        await this.google.stopWatch(token, watch.channelId, watch.resourceId);
      const subscription = meta.microsoftSubscription as
        | MicrosoftSubscription
        | undefined;
      if (subscription)
        await this.microsoft.unsubscribe(token, subscription.id);
    } catch {
      // Expired anyway.
    }
  }

  /**
   * Calendars that aren't held back. Someone may have connected one before
   * it was; trying theirs could only fail until it's let go again.
   */
  private providersInUse() {
    const soon = this.config.comingSoon;
    return CALENDAR_PROVIDERS.filter((provider) => !soon.has(provider));
  }

  /** Hourly: renew watches that end within a day. */
  @Cron(CronExpression.EVERY_HOUR)
  @TrackJob('calendar-watches')
  async renew() {
    if (!this.config.publicApiUrl?.startsWith('https://')) return;
    const soon = Date.now() + 24 * 3600 * 1000;
    for (const provider of this.providersInUse()) {
      for (const connection of await this.connections.allActive(provider)) {
        const meta = connection.metadata ?? {};
        const current =
          (meta.googleWatch as GoogleWatch | undefined) ??
          (meta.microsoftSubscription as MicrosoftSubscription | undefined);
        if (current && new Date(current.expiresAt).getTime() > soon) continue;
        if (provider === 'microsoft_calendar' && current) {
          try {
            const token = await this.connections.accessToken(connection);
            const renewed = await this.microsoft.renew(
              token,
              (current as MicrosoftSubscription).id,
            );
            await this.connections.setMetadata(connection.id, {
              microsoftSubscription: {
                id: renewed.id,
                expiresAt: renewed.expirationDateTime,
              },
            });
            continue;
          } catch {
            // Gone: start a new one below.
          }
        }
        await this.watch(connection);
      }
    }
  }

  /** Every half hour: catch changes even where notifications don't arrive. */
  @Cron(CronExpression.EVERY_30_MINUTES)
  @TrackJob('calendar-changes')
  async poll() {
    for (const provider of this.providersInUse()) {
      for (const connection of await this.connections.allActive(provider)) {
        await this.calendar.queueCheck(connection.id);
      }
    }
  }
}
