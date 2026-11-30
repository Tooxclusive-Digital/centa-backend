import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  COMING_SOON_BY_DEFAULT,
  type CalendarProvider,
  type IntegrationKey,
} from './integration-keys';

type OAuthApp = { clientId: string; clientSecret: string; redirectUri: string };

/** A Google service account allowed domain-wide delegation by a company. */
export type WorkspaceServiceAccount = {
  clientEmail: string;
  privateKey: string;
  /** The numeric client ID an admin pastes into Google Admin. */
  clientId: string;
};

/**
 * Everything the integrations read from the environment. Each integration
 * is optional: one that isn't configured shows as unavailable instead of
 * stopping the app from starting.
 */
@Injectable()
export class IntegrationsConfig {
  constructor(private readonly config: ConfigService) {}

  private get(name: string) {
    const value = this.config.get<string>(name);
    return value && value.trim() ? value.trim() : null;
  }

  private app(prefix: string, redirectVar: string): OAuthApp | null {
    const clientId = this.get(`${prefix}_CLIENT_ID`);
    const clientSecret = this.get(`${prefix}_CLIENT_SECRET`);
    const redirectUri = this.get(redirectVar);
    if (!clientId || !clientSecret || !redirectUri) return null;
    return { clientId, clientSecret, redirectUri };
  }

  /**
   * Integrations held back as "Coming soon": INTEGRATIONS_COMING_SOON as a
   * comma list ("none" for nothing held back), else COMING_SOON_BY_DEFAULT.
   */
  get comingSoon(): Set<IntegrationKey> {
    const raw = this.get('INTEGRATIONS_COMING_SOON');
    if (raw === null) return new Set(COMING_SOON_BY_DEFAULT);
    if (raw.toLowerCase() === 'none') return new Set();
    return new Set(
      raw
        .split(',')
        .map((key) => key.trim())
        .filter(Boolean) as IntegrationKey[],
    );
  }

  /** Google's sign-in app, unless Google is held back as coming soon. */
  get google() {
    if (this.comingSoon.has('google_calendar')) return null;
    return this.app('GOOGLE', 'GOOGLE_CALENDAR_REDIRECT_URI');
  }

  get microsoft() {
    if (this.comingSoon.has('microsoft_calendar')) return null;
    const app = this.app('MICROSOFT', 'MICROSOFT_CALENDAR_REDIRECT_URI');
    return app
      ? { ...app, tenant: this.get('MICROSOFT_TENANT') ?? 'common' }
      : null;
  }

  get slack() {
    if (this.comingSoon.has('slack')) return null;
    return this.app('SLACK', 'SLACK_REDIRECT_URI');
  }

  /**
   * CentaHR as a client of SalesCenta's Phase 2 API (phase-2-api.md):
   * where to send the owner to approve, and where to call afterwards.
   */
  get salescenta() {
    if (this.comingSoon.has('salescenta')) return null;
    const app = this.app('SALESCENTA', 'SALESCENTA_REDIRECT_URI');
    const apiUrl = this.get('SALESCENTA_API_URL');
    const appUrl = this.get('SALESCENTA_APP_URL');
    if (!app || !apiUrl || !appUrl) return null;
    return {
      ...app,
      apiUrl: apiUrl.replace(/\/$/, ''),
      appUrl: appUrl.replace(/\/$/, ''),
    };
  }

  calendarApp(provider: CalendarProvider) {
    return provider === 'google_calendar' ? this.google : this.microsoft;
  }

  /** Signs OAuth state so a callback can't be forged or replayed late. */
  get stateSecret() {
    return this.get('INTEGRATIONS_STATE_SECRET');
  }

  /** 32 bytes, base64: encrypts every stored token. */
  get encryptionKey() {
    return this.get('INTEGRATIONS_ENCRYPTION_KEY');
  }

  get workspaceServiceAccount(): WorkspaceServiceAccount | null {
    if (this.comingSoon.has('google_workspace')) return null;
    const raw = this.get('GOOGLE_WORKSPACE_SERVICE_ACCOUNT');
    if (!raw) return null;
    try {
      const json = JSON.parse(
        raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8'),
      ) as { client_email?: string; private_key?: string; client_id?: string };
      if (!json.client_email || !json.private_key || !json.client_id) {
        return null;
      }
      return {
        clientEmail: json.client_email,
        privateKey: json.private_key,
        clientId: json.client_id,
      };
    } catch {
      return null;
    }
  }

  /**
   * The API's public address, for calendar feed links and the webhooks
   * Google and Microsoft call. Falls back to the origin of the Google
   * redirect URI, which is on the same public host.
   */
  get publicApiUrl() {
    const explicit = this.get('API_PUBLIC_URL');
    // The redirect URIs are on the public host, whether or not live yet.
    const fallback =
      this.get('GOOGLE_CALENDAR_REDIRECT_URI') ??
      this.get('MICROSOFT_CALENDAR_REDIRECT_URI') ??
      this.get('SLACK_REDIRECT_URI');
    const raw = explicit ?? fallback;
    if (!raw) return null;
    try {
      return new URL(raw).origin;
    } catch {
      return null;
    }
  }

  /** Where people are sent back to after connecting, by app. */
  get dashboardUrl() {
    return this.get('CLIENT_DASHBOARD_URL') ?? this.get('CLIENT_URL');
  }

  get portalUrl() {
    return this.get('EMPLOYEE_PORTAL_URL');
  }

  /** Origins allowed to receive the popup's "connected" message. */
  get appOrigins(): string[] {
    return [this.dashboardUrl, this.portalUrl, this.get('CLIENT_URL')]
      .filter((value): value is string => Boolean(value))
      .map((value) => {
        try {
          return new URL(value).origin;
        } catch {
          return null;
        }
      })
      .filter((value): value is string => Boolean(value));
  }

  requireStateSecret() {
    const secret = this.stateSecret;
    if (!secret) {
      throw new BadRequestException(
        'Integrations are not set up on this server (INTEGRATIONS_STATE_SECRET is missing).',
      );
    }
    return secret;
  }
}
