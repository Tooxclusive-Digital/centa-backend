import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import { AvailabilityService } from './calendar/availability.service';
import { CalendarSyncService } from './calendar/calendar-sync.service';
import { CalendarWatchService } from './calendar/calendar-watch.service';
import {
  ConnectionsService,
  summarise,
} from './connections/connections.service';
import { IntegrationsCipher } from './crypto/integrations-cipher';
import { CalendarFeedsService } from './feeds/calendar-feeds.service';
import {
  CALENDAR_PROVIDERS,
  COMPANY_INTEGRATIONS,
  DEFAULT_SETTINGS,
  FEED_KINDS,
  type CalendarProvider,
  type CompanyIntegrationKey,
  type FeedKind,
} from './integration-keys';
import { IntegrationsConfig } from './integrations.config';
import {
  createOAuthState,
  InvalidOAuthStateError,
  readOAuthState,
} from './oauth/oauth-state';
import { GoogleCalendarClient } from './providers/google/google-calendar.client';
import { GoogleOAuth } from './providers/google/google-oauth';
import {
  GoogleWorkspaceDelegation,
  WORKSPACE_SCOPES,
} from './providers/google/google-workspace';
import { MicrosoftOAuth } from './providers/microsoft/microsoft-oauth';
import { ProviderError } from './providers/provider-error';
import { SlackClient } from './providers/slack/slack.client';
import { integrationUserPreferences } from './schema/integrations.schema';
import {
  CompanyIntegrationsService,
  mergeSettings,
} from './settings/company-integrations.service';
import { SlackNotificationsService } from './slack/slack-notifications.service';

export const PROVIDER_LABELS: Record<string, string> = {
  google_calendar: 'Google Calendar',
  microsoft_calendar: 'Outlook Calendar',
  slack: 'Slack',
  salescenta: 'SalesCenta',
};

/** What the callback page shows and tells the tab that opened it. */
export type CallbackResult = {
  ok: boolean;
  provider: string;
  message: string;
  returnTo: string | null;
};

/** The Settings > Integrations page and each person's connections. */
@Injectable()
export class IntegrationsService {
  private readonly logger = new Logger(IntegrationsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly config: IntegrationsConfig,
    private readonly cipher: IntegrationsCipher,
    private readonly settings: CompanyIntegrationsService,
    private readonly connections: ConnectionsService,
    private readonly calendar: CalendarSyncService,
    private readonly watch: CalendarWatchService,
    private readonly availability: AvailabilityService,
    private readonly feeds: CalendarFeedsService,
    private readonly slackNotifications: SlackNotificationsService,
    private readonly google: GoogleOAuth,
    private readonly googleCalendar: GoogleCalendarClient,
    private readonly microsoft: MicrosoftOAuth,
    private readonly slack: SlackClient,
    private readonly workspace: GoogleWorkspaceDelegation,
  ) {}

  // ------------------------------------------------------------- catalog

  /** Which integrations this server can offer at all. */
  private available() {
    const ready = Boolean(this.cipher.ready && this.config.stateSecret);
    const soon = this.config.comingSoon;
    return {
      google_calendar: ready && Boolean(this.config.google),
      microsoft_calendar: ready && Boolean(this.config.microsoft),
      slack: ready && Boolean(this.config.slack),
      salescenta: ready && Boolean(this.config.salescenta),
      google_workspace: Boolean(this.config.workspaceServiceAccount),
      calendar_feeds:
        !soon.has('calendar_feeds') &&
        this.cipher.ready &&
        Boolean(this.config.publicApiUrl),
    };
  }

  /** The company's integrations page. */
  async catalog(user: User) {
    const [settings, counts, slack, salescenta] = await Promise.all([
      this.settings.all(user.companyId),
      this.connections.countByProvider(user.companyId),
      this.connections.company(user.companyId, 'slack'),
      this.connections.company(user.companyId, 'salescenta'),
    ]);
    const account = this.config.workspaceServiceAccount;
    return {
      settings,
      // From live permissions: a session signed in before the grant still
      // gets the right controls.
      canManage: (user.permissions ?? []).includes('integrations.manage'),
      available: this.available(),
      comingSoon: [...this.config.comingSoon],
      people: {
        google_calendar: counts.google_calendar ?? {
          connected: 0,
          needsAttention: 0,
        },
        microsoft_calendar: counts.microsoft_calendar ?? {
          connected: 0,
          needsAttention: 0,
        },
      },
      slack: slack ? summarise(slack) : null,
      salescenta: salescenta ? summarise(salescenta) : null,
      workspace: account
        ? {
            clientId: account.clientId,
            serviceAccount: account.clientEmail,
            scopes: WORKSPACE_SCOPES,
          }
        : null,
    };
  }

  /** One person's own connections and what they may connect. */
  async me(user: User) {
    const [connections, calendar, slack, feeds, slackDms] = await Promise.all([
      this.connections.mine(user.id),
      this.settings.get(user.companyId, 'calendar'),
      this.connections.company(user.companyId, 'slack'),
      this.feeds.mine(user),
      this.slackNotifications.wantsDirectMessages(user.id),
    ]);
    const available = this.available();
    const slackSettings = await this.settings.get(user.companyId, 'slack');
    return {
      calendars: CALENDAR_PROVIDERS.map((provider) => {
        const connection = connections.find((c) => c.provider === provider);
        return {
          provider,
          name: PROVIDER_LABELS[provider],
          available:
            available[provider] &&
            calendar.enabled &&
            calendar.providers[provider],
          comingSoon: this.config.comingSoon.has(provider),
          connection: connection ? summarise(connection) : null,
        };
      }),
      features: calendar.enabled ? calendar.features : null,
      feeds,
      slack: {
        connected: Boolean(slack && slack.status === 'active'),
        directMessagesOn: slackSettings.directMessages,
        mine: slackDms,
      },
    };
  }

  // ------------------------------------------------------------ settings

  async updateSettings(
    user: User,
    key: string,
    patch: Record<string, unknown>,
    ip?: string,
  ) {
    if (!(COMPANY_INTEGRATIONS as readonly string[]).includes(key)) {
      throw new NotFoundException('Unknown integration');
    }
    const integration = key as CompanyIntegrationKey;
    // Only keys the settings know, of the right type.
    const clean = mergeSettings(
      DEFAULT_SETTINGS[integration] as Record<string, unknown>,
      patch,
    );
    const allowed: Record<string, unknown> = {};
    for (const field of Object.keys(patch)) {
      if (field in clean)
        allowed[field] = (clean as Record<string, unknown>)[field];
    }
    if (integration === 'google_workspace') {
      if ('verifiedAt' in allowed) delete allowed.verifiedAt;
      if (typeof allowed.domain === 'string') {
        const domain = allowed.domain.trim().toLowerCase().replace(/^@/, '');
        if (domain && !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) {
          throw new BadRequestException('Enter a domain such as acme.com.');
        }
        allowed.domain = domain || null;
        // A new domain has to be proven again.
        allowed.verifiedAt = null;
      }
    }
    if (
      integration === 'slack' &&
      'channelId' in allowed &&
      !allowed.channelId
    ) {
      allowed.channelName = null;
    }
    return this.settings.update(user.companyId, integration, allowed, {
      userId: user.id,
      ip,
    });
  }

  // ------------------------------------------------------------- returnTo

  /** Only back to CentaHR's own sites. */
  private safeReturnTo(value?: string | null) {
    if (!value) return null;
    try {
      const url = new URL(value);
      return this.config.appOrigins.includes(url.origin)
        ? url.toString()
        : null;
    } catch {
      return null;
    }
  }

  // ------------------------------------------------------------ calendars

  async calendarConnectUrl(user: User, provider: string, returnTo?: string) {
    if (!(CALENDAR_PROVIDERS as readonly string[]).includes(provider)) {
      throw new NotFoundException('Unknown calendar');
    }
    const calendarProvider = provider as CalendarProvider;
    const app = this.config.calendarApp(calendarProvider);
    if (this.config.comingSoon.has(calendarProvider)) {
      throw new BadRequestException(
        `${PROVIDER_LABELS[provider]} is coming soon.`,
      );
    }
    if (!app || !this.available()[calendarProvider]) {
      throw new BadRequestException(
        `${PROVIDER_LABELS[provider]} isn't set up on this server yet.`,
      );
    }
    const calendar = await this.settings.get(user.companyId, 'calendar');
    if (!calendar.enabled || !calendar.providers[calendarProvider]) {
      throw new ForbiddenException(
        `Your company has switched off ${PROVIDER_LABELS[provider]}. Ask an admin to turn it on in Settings > Integrations.`,
      );
    }
    const state = createOAuthState(this.config.requireStateSecret(), {
      provider,
      companyId: user.companyId,
      userId: user.id,
      returnTo: this.safeReturnTo(returnTo),
    });
    const url =
      calendarProvider === 'google_calendar'
        ? this.google.authUrl(this.config.google!, state, user.email)
        : this.microsoft.authUrl(this.config.microsoft!, state, user.email);
    return { url };
  }

  async calendarCallback(
    provider: CalendarProvider,
    query: { code?: string; state?: string; error?: string },
    ip?: string,
  ): Promise<CallbackResult> {
    const name = PROVIDER_LABELS[provider];
    let returnTo: string | null = null;
    try {
      const state = readOAuthState(
        this.config.requireStateSecret(),
        query.state,
        provider,
      );
      returnTo = state.returnTo;
      if (query.error || !query.code) {
        return {
          ok: false,
          provider,
          returnTo,
          message:
            query.error === 'access_denied'
              ? `You didn't allow access, so ${name} isn't connected.`
              : `${name} didn't finish connecting. Please try again.`,
        };
      }
      const app = this.config.calendarApp(provider);
      if (!app) throw new BadRequestException(`${name} isn't set up.`);
      const tokens =
        provider === 'google_calendar'
          ? await this.google.exchangeCode(this.config.google!, query.code)
          : await this.microsoft.exchangeCode(
              this.config.microsoft!,
              query.code,
            );
      if (!tokens.refreshToken) {
        throw new BadRequestException(
          `${name} didn't allow offline access. Please try again.`,
        );
      }
      const account =
        provider === 'google_calendar'
          ? await this.google.account(tokens.accessToken)
          : await this.microsoft.account(tokens.accessToken);
      const connection = await this.connections.save({
        companyId: state.companyId,
        userId: state.userId,
        provider,
        tokens,
        accountId: account.id,
        accountLabel: account.email || null,
        connectedBy: state.userId,
        ip,
      });
      // Notifications, and what's already booked, in the background.
      void this.watch.watch(connection);
      void this.calendar.backfill(state.userId);
      return {
        ok: true,
        provider,
        returnTo,
        message: `${name} is connected${account.email ? ` as ${account.email}` : ''}. You can close this window.`,
      };
    } catch (error) {
      return this.failed(provider, returnTo, error);
    }
  }

  private failed(
    provider: string,
    returnTo: string | null,
    error: unknown,
  ): CallbackResult {
    const name = PROVIDER_LABELS[provider] ?? provider;
    if (error instanceof InvalidOAuthStateError) {
      return {
        ok: false,
        provider,
        returnTo,
        message:
          'This sign-in link has expired. Go back to CentaHR and try again.',
      };
    }
    this.logger.warn(
      `${provider} callback failed: ${(error as Error)?.message}`,
    );
    return {
      ok: false,
      provider,
      returnTo,
      message:
        error instanceof BadRequestException
          ? String(
              (error.getResponse() as { message?: string })?.message ??
                error.message,
            )
          : `${name} couldn't be connected. Please try again.`,
    };
  }

  async disconnectCalendar(user: User, provider: string, ip?: string) {
    if (!(CALENDAR_PROVIDERS as readonly string[]).includes(provider)) {
      throw new NotFoundException('Unknown calendar');
    }
    const connection = await this.connections.personal(
      user.id,
      provider as CalendarProvider,
    );
    if (!connection) throw new NotFoundException('Not connected');
    await this.watch.stop(connection);
    await this.connections.remove(connection, { userId: user.id, ip });
    return { disconnected: true };
  }

  checkAvailability(
    user: User,
    p: {
      userIds?: string[];
      employeeIds?: string[];
      start: string;
      end: string;
    },
  ) {
    return this.availability.check(user, {
      userIds: p.userIds ?? [],
      employeeIds: p.employeeIds ?? [],
      start: new Date(p.start),
      end: new Date(p.end),
    });
  }

  // ---------------------------------------------------------------- slack

  async slackConnectUrl(user: User, returnTo?: string) {
    const app = this.config.slack;
    if (!app || !this.available().slack) {
      throw new BadRequestException("Slack isn't set up on this server yet.");
    }
    const state = createOAuthState(this.config.requireStateSecret(), {
      provider: 'slack',
      companyId: user.companyId,
      userId: user.id,
      returnTo: this.safeReturnTo(returnTo),
    });
    return { url: this.slack.authUrl(app, state) };
  }

  async slackCallback(
    query: { code?: string; state?: string; error?: string },
    ip?: string,
  ): Promise<CallbackResult> {
    let returnTo: string | null = null;
    try {
      const state = readOAuthState(
        this.config.requireStateSecret(),
        query.state,
        'slack',
      );
      returnTo = state.returnTo;
      if (query.error || !query.code) {
        return {
          ok: false,
          provider: 'slack',
          returnTo,
          message:
            "Slack wasn't added. You can try again from Settings > Integrations.",
        };
      }
      const install = await this.slack.exchangeCode(
        this.config.slack!,
        query.code,
      );
      await this.connections.save({
        companyId: state.companyId,
        userId: null,
        provider: 'slack',
        tokens: install,
        accountId: install.teamId,
        accountLabel: install.teamName,
        connectedBy: state.userId,
        metadata: { botUserId: install.botUserId, teamName: install.teamName },
        ip,
      });
      return {
        ok: true,
        provider: 'slack',
        returnTo,
        message: `CentaHR is in ${install.teamName}. Choose a channel in Settings > Integrations.`,
      };
    } catch (error) {
      return this.failed('slack', returnTo, error);
    }
  }

  private async slackConnection(user: User) {
    const connection = await this.connections.company(user.companyId, 'slack');
    if (!connection) throw new NotFoundException('Slack is not connected');
    return connection;
  }

  async slackChannels(user: User) {
    const connection = await this.slackConnection(user);
    try {
      const token = await this.connections.accessToken(connection);
      return await this.slack.channels(token);
    } catch (error) {
      if (error instanceof ProviderError && error.reconnect) {
        await this.connections.markNeedsReconnect(connection, error.message);
      }
      throw new BadRequestException(
        'Slack channels could not be loaded. Reconnect Slack and try again.',
      );
    }
  }

  async slackTest(user: User) {
    const settings = await this.settings.get(user.companyId, 'slack');
    if (!settings.channelId) {
      throw new BadRequestException('Choose a channel first.');
    }
    try {
      await this.slackNotifications.test(user.companyId, settings.channelId);
      return { sent: true };
    } catch (error) {
      const code = error instanceof ProviderError ? error.code : null;
      throw new BadRequestException(
        code === 'not_in_channel' || code === 'channel_not_found'
          ? 'Add the CentaHR app to that private channel in Slack (/invite @CentaHR), then try again.'
          : "The test message didn't send. Check the channel and try again.",
      );
    }
  }

  async disconnectSlack(user: User, ip?: string) {
    const connection = await this.slackConnection(user);
    await this.connections.remove(connection, { userId: user.id, ip });
    return { disconnected: true };
  }

  async setPreferences(user: User, p: { slackDirectMessages?: boolean }) {
    if (typeof p.slackDirectMessages !== 'boolean') return this.me(user);
    await this.db
      .insert(integrationUserPreferences)
      .values({ userId: user.id, slackDirectMessages: p.slackDirectMessages })
      .onConflictDoUpdate({
        target: integrationUserPreferences.userId,
        set: {
          slackDirectMessages: p.slackDirectMessages,
          updatedAt: new Date(),
        },
      })
      .execute();
    return this.me(user);
  }

  // ------------------------------------------------------------ workspace

  /**
   * Proves the Workspace delegation works by reading the admin's own
   * calendar through it, then lets leave reach everyone's calendar.
   */
  async verifyWorkspace(user: User, ip?: string) {
    const account = this.config.workspaceServiceAccount;
    if (!account) {
      throw new BadRequestException(
        "Google Workspace access isn't set up on this server yet.",
      );
    }
    const workspace = await this.settings.get(
      user.companyId,
      'google_workspace',
    );
    if (!workspace.domain)
      throw new BadRequestException('Enter your domain first.');
    if (!user.email.toLowerCase().endsWith(`@${workspace.domain}`)) {
      throw new BadRequestException(
        `Verify while signed in with your @${workspace.domain} account.`,
      );
    }
    try {
      const token = await this.workspace.accessTokenFor(account, user.email);
      await this.googleCalendar.busy(
        token,
        new Date(),
        new Date(Date.now() + 3600_000),
      );
    } catch (error) {
      this.logger.warn(
        `Workspace verification failed: ${(error as Error).message}`,
      );
      throw new BadRequestException(
        `Google didn't allow CentaHR in yet. In Google Admin, add client ID ${account.clientId} with the calendar.events scope, wait a few minutes, then verify again.`,
      );
    }
    return this.settings.update(
      user.companyId,
      'google_workspace',
      { verifiedAt: new Date().toISOString() },
      { userId: user.id, ip },
    );
  }

  // ---------------------------------------------------------------- feeds

  async resetFeed(user: User, kind: string) {
    if (!(FEED_KINDS as readonly string[]).includes(kind)) {
      throw new NotFoundException('Unknown calendar');
    }
    const link = await this.feeds.reset(user, kind as FeedKind);
    if (!link)
      throw new BadRequestException(
        "Calendar links aren't set up on this server.",
      );
    return link;
  }
}
