import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, desc, eq, inArray, isNull } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';

import { IntegrationsCipher } from '../crypto/integrations-cipher';
import {
  CALENDAR_PROVIDERS,
  type CalendarProvider,
  type ConnectionProvider,
} from '../integration-keys';
import { IntegrationsConfig } from '../integrations.config';
import type { OAuthTokens } from '../providers/google/google-oauth';
import { GoogleOAuth } from '../providers/google/google-oauth';
import { MicrosoftOAuth } from '../providers/microsoft/microsoft-oauth';
import { ProviderError } from '../providers/provider-error';
import { SlackClient } from '../providers/slack/slack.client';
import { integrationConnections } from '../schema/integrations.schema';

export type Connection = typeof integrationConnections.$inferSelect;

/** What the UI may see about a connection: never the tokens. */
export type ConnectionSummary = {
  id: string;
  provider: string;
  accountLabel: string | null;
  status: string;
  lastError: string | null;
  lastErrorAt: Date | null;
  lastSyncedAt: Date | null;
  connectedAt: Date;
};

export const summarise = (c: Connection): ConnectionSummary => ({
  id: c.id,
  provider: c.provider,
  accountLabel: c.accountLabel,
  status: c.status,
  lastError: c.lastError,
  lastErrorAt: c.lastErrorAt,
  lastSyncedAt: c.lastSyncedAt,
  connectedAt: c.connectedAt,
});

const PROVIDER_NAMES: Record<string, string> = {
  google_calendar: 'Google Calendar',
  microsoft_calendar: 'Outlook Calendar',
  slack: 'Slack',
  salescenta: 'SalesCenta',
};

/** Refresh a minute early, so a token never expires mid-request. */
const REFRESH_MARGIN_MS = 60_000;

@Injectable()
export class ConnectionsService {
  private readonly logger = new Logger(ConnectionsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly config: IntegrationsConfig,
    private readonly cipher: IntegrationsCipher,
    private readonly audit: AuditService,
    private readonly google: GoogleOAuth,
    private readonly microsoft: MicrosoftOAuth,
    private readonly slack: SlackClient,
    private readonly push: PushNotificationService,
    private readonly pusher: PusherService,
  ) {}

  private encrypt(value: string | null | undefined) {
    return this.cipher.encrypt(value);
  }

  private decrypt(value: string | null | undefined) {
    return this.cipher.decrypt(value);
  }

  // ---------------------------------------------------------------- reads

  async byId(id: string) {
    const [row] = await this.db
      .select()
      .from(integrationConnections)
      .where(eq(integrationConnections.id, id))
      .limit(1)
      .execute();
    return row ?? null;
  }

  async personal(userId: string, provider: ConnectionProvider) {
    const [row] = await this.db
      .select()
      .from(integrationConnections)
      .where(
        and(
          eq(integrationConnections.userId, userId),
          eq(integrationConnections.provider, provider),
        ),
      )
      .limit(1)
      .execute();
    return row ?? null;
  }

  /** Everything a person has connected. */
  async mine(userId: string) {
    return this.db
      .select()
      .from(integrationConnections)
      .where(eq(integrationConnections.userId, userId))
      .execute();
  }

  /**
   * The calendar CentaHR writes to for this person: their working one, the
   * most recently connected if they have both.
   */
  async calendarFor(userId: string, allowed?: CalendarProvider[]) {
    const providers = allowed ?? [...CALENDAR_PROVIDERS];
    if (!providers.length) return null;
    const [row] = await this.db
      .select()
      .from(integrationConnections)
      .where(
        and(
          eq(integrationConnections.userId, userId),
          inArray(integrationConnections.provider, providers),
          eq(integrationConnections.status, 'active'),
        ),
      )
      .orderBy(desc(integrationConnections.connectedAt))
      .limit(1)
      .execute();
    return row ?? null;
  }

  /** The company-wide connection (Slack). */
  async company(companyId: string, provider: ConnectionProvider) {
    const [row] = await this.db
      .select()
      .from(integrationConnections)
      .where(
        and(
          eq(integrationConnections.companyId, companyId),
          eq(integrationConnections.provider, provider),
          isNull(integrationConnections.userId),
        ),
      )
      .limit(1)
      .execute();
    return row ?? null;
  }

  /** Active connections of a provider across companies, for renewals. */
  async allActive(provider: ConnectionProvider) {
    return this.db
      .select()
      .from(integrationConnections)
      .where(
        and(
          eq(integrationConnections.provider, provider),
          eq(integrationConnections.status, 'active'),
        ),
      )
      .execute();
  }

  async countByProvider(companyId: string) {
    const rows = await this.db
      .select({
        provider: integrationConnections.provider,
        status: integrationConnections.status,
        userId: integrationConnections.userId,
      })
      .from(integrationConnections)
      .where(eq(integrationConnections.companyId, companyId))
      .execute();
    const out: Record<string, { connected: number; needsAttention: number }> =
      {};
    for (const row of rows) {
      if (!row.userId) continue;
      const entry = (out[row.provider] ??= { connected: 0, needsAttention: 0 });
      if (row.status === 'active') entry.connected++;
      else entry.needsAttention++;
    }
    return out;
  }

  // --------------------------------------------------------------- writes

  /** Saves a sign-in: a person's calendar (userId) or the company's Slack. */
  async save(p: {
    companyId: string;
    userId: string | null;
    provider: ConnectionProvider;
    tokens: OAuthTokens;
    accountId: string | null;
    accountLabel: string | null;
    connectedBy: string;
    metadata?: Record<string, unknown>;
    ip?: string;
  }): Promise<Connection> {
    const existing = p.userId
      ? await this.personal(p.userId, p.provider)
      : await this.company(p.companyId, p.provider);
    const now = new Date();
    const values = {
      accountId: p.accountId,
      accountLabel: p.accountLabel,
      scopes: p.tokens.scopes,
      accessTokenEnc: this.encrypt(p.tokens.accessToken),
      // Google only returns a refresh token on consent; keep the old one.
      refreshTokenEnc: p.tokens.refreshToken
        ? this.encrypt(p.tokens.refreshToken)
        : (existing?.refreshTokenEnc ?? null),
      accessTokenExpiresAt: p.tokens.expiresAt,
      status: 'active',
      lastError: null,
      lastErrorAt: null,
      metadata: { ...(existing?.metadata ?? {}), ...(p.metadata ?? {}) },
      connectedBy: p.connectedBy,
      connectedAt: now,
      updatedAt: now,
    };

    let saved: Connection;
    if (existing) {
      [saved] = await this.db
        .update(integrationConnections)
        .set(values)
        .where(eq(integrationConnections.id, existing.id))
        .returning()
        .execute();
    } else {
      [saved] = await this.db
        .insert(integrationConnections)
        .values({
          ...values,
          companyId: p.companyId,
          userId: p.userId,
          provider: p.provider,
        })
        .returning()
        .execute();
    }

    await this.audit.logAction({
      action: existing ? 'reconnect' : 'connect',
      entity: 'integration_connection',
      entityId: saved.id,
      userId: p.connectedBy,
      ipAddress: p.ip,
      details: `Connected ${PROVIDER_NAMES[p.provider] ?? p.provider}${
        p.accountLabel ? ` (${p.accountLabel})` : ''
      }`,
      changes: {
        provider: p.provider,
        account: p.accountLabel,
        scope: p.userId ? 'personal' : 'company',
      },
    });
    return saved;
  }

  async setMetadata(id: string, patch: Record<string, unknown>) {
    const connection = await this.byId(id);
    if (!connection) return;
    await this.db
      .update(integrationConnections)
      .set({
        metadata: { ...(connection.metadata ?? {}), ...patch },
        updatedAt: new Date(),
      })
      .where(eq(integrationConnections.id, id))
      .execute();
  }

  async markSynced(id: string) {
    await this.db
      .update(integrationConnections)
      .set({ lastSyncedAt: new Date(), lastError: null, lastErrorAt: null })
      .where(eq(integrationConnections.id, id))
      .execute();
  }

  async markError(id: string, message: string) {
    await this.db
      .update(integrationConnections)
      .set({ lastError: message.slice(0, 500), lastErrorAt: new Date() })
      .where(eq(integrationConnections.id, id))
      .execute();
  }

  /**
   * Access was revoked or expired: the connection stops being used until
   * the person reconnects, and they're told once.
   */
  async markNeedsReconnect(connection: Connection, message: string) {
    if (connection.status === 'needs_reconnect') {
      await this.markError(connection.id, message);
      return;
    }
    await this.db
      .update(integrationConnections)
      .set({
        status: 'needs_reconnect',
        lastError: message.slice(0, 500),
        lastErrorAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(integrationConnections.id, connection.id))
      .execute();
    await this.tellToReconnect(connection);
  }

  private async tellToReconnect(connection: Connection) {
    const name = PROVIDER_NAMES[connection.provider] ?? connection.provider;
    try {
      const recipients = connection.userId
        ? [connection.userId]
        : connection.connectedBy
          ? [connection.connectedBy]
          : [];
      if (!recipients.length) return;
      const people = await this.db
        .select({ id: employees.id })
        .from(employees)
        .where(inArray(employees.userId, recipients))
        .execute();
      // A personal calendar is reconnected from the portal profile, which
      // everyone with an employee record has; Slack from dashboard settings.
      const url = connection.userId
        ? this.config.portalUrl &&
          `${this.config.portalUrl}/ess/profile?tab=connections`
        : this.config.dashboardUrl &&
          `${this.config.dashboardUrl}/dashboard/settings/integrations`;
      for (const person of people) {
        const body = connection.userId
          ? `CentaHR can no longer reach your ${name}. Reconnect it in your profile to keep meetings and time off in sync.`
          : `CentaHR lost access to ${name}. Reconnect it in Settings > Integrations.`;
        await this.pusher.createEmployeeNotification(
          connection.companyId,
          person.id,
          body,
          'integration',
        );
        await this.push.createAndSendToEmployee(person.id, {
          title: `Reconnect ${name}`,
          body,
          type: 'integration',
          url: url || undefined,
        });
      }
    } catch (error) {
      this.logger.error('Reconnect notice failed', error);
    }
  }

  /** Removes a connection and tells the provider to forget CentaHR. */
  async remove(connection: Connection, actor: { userId: string; ip?: string }) {
    try {
      const token =
        this.decrypt(connection.refreshTokenEnc) ??
        this.decrypt(connection.accessTokenEnc);
      if (token && connection.provider === 'google_calendar') {
        await this.google.revoke(token);
      }
      const access = this.decrypt(connection.accessTokenEnc);
      if (access && connection.provider === 'slack') {
        await this.slack.revoke(access);
      }
    } catch (error) {
      this.logger.warn(`Revoking ${connection.provider} failed: ${error}`);
    }
    await this.db
      .delete(integrationConnections)
      .where(eq(integrationConnections.id, connection.id))
      .execute();
    await this.audit.logAction({
      action: 'disconnect',
      entity: 'integration_connection',
      entityId: connection.id,
      userId: actor.userId,
      ipAddress: actor.ip,
      details: `Disconnected ${PROVIDER_NAMES[connection.provider] ?? connection.provider}${
        connection.accountLabel ? ` (${connection.accountLabel})` : ''
      }`,
      changes: { provider: connection.provider },
    });
  }

  // --------------------------------------------------------------- tokens

  /**
   * A working access token, refreshed when it's about to expire. Throws a
   * ProviderError; when it says reconnect, the connection is marked.
   */
  async accessToken(connection: Connection): Promise<string> {
    if (connection.status !== 'active') {
      throw new ProviderError(
        `${PROVIDER_NAMES[connection.provider]} needs reconnecting`,
        null,
        'needs_reconnect',
        true,
      );
    }
    const current = this.decrypt(connection.accessTokenEnc);
    const expiresAt = connection.accessTokenExpiresAt?.getTime() ?? null;
    if (
      current &&
      (expiresAt === null || expiresAt - REFRESH_MARGIN_MS > Date.now())
    ) {
      return current;
    }

    const refreshToken = this.decrypt(connection.refreshTokenEnc);
    if (!refreshToken) {
      if (current && connection.provider === 'slack') return current;
      const error = new ProviderError(
        'No refresh token: sign in again',
        null,
        'invalid_grant',
        true,
      );
      await this.markNeedsReconnect(connection, error.message);
      throw error;
    }

    try {
      const tokens = await this.refreshWith(connection, refreshToken);
      await this.db
        .update(integrationConnections)
        .set({
          accessTokenEnc: this.encrypt(tokens.accessToken),
          refreshTokenEnc: tokens.refreshToken
            ? this.encrypt(tokens.refreshToken)
            : connection.refreshTokenEnc,
          accessTokenExpiresAt: tokens.expiresAt,
          updatedAt: new Date(),
        })
        .where(eq(integrationConnections.id, connection.id))
        .execute();
      return tokens.accessToken;
    } catch (error) {
      if (error instanceof ProviderError && error.reconnect) {
        await this.markNeedsReconnect(connection, error.message);
      } else if (error instanceof Error) {
        await this.markError(connection.id, error.message);
      }
      throw error;
    }
  }

  private refreshWith(connection: Connection, refreshToken: string) {
    switch (connection.provider) {
      case 'google_calendar': {
        const app = this.config.google;
        if (!app) throw new ProviderError('Google is not set up', null, null);
        return this.google.refresh(app, refreshToken);
      }
      case 'microsoft_calendar': {
        const app = this.config.microsoft;
        if (!app)
          throw new ProviderError('Microsoft is not set up', null, null);
        return this.microsoft.refresh(app, refreshToken);
      }
      case 'slack': {
        const app = this.config.slack;
        if (!app) throw new ProviderError('Slack is not set up', null, null);
        return this.slack.refresh(app, refreshToken);
      }
      default:
        throw new ProviderError(
          `Unknown provider ${connection.provider}`,
          null,
          null,
        );
    }
  }
}
