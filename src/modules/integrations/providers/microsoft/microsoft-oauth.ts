import { Injectable } from '@nestjs/common';
import axios from 'axios';

import type { OAuthTokens } from '../google/google-oauth';
import { providerError } from '../provider-error';

/** Read and write the person's own calendar, and stay signed in. */
export const MICROSOFT_CALENDAR_SCOPES = [
  'openid',
  'email',
  'offline_access',
  'User.Read',
  'Calendars.ReadWrite',
];

type App = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  tenant: string;
};

const authority = (tenant: string) =>
  `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0`;

const expiry = (seconds: unknown) =>
  seconds !== undefined ? new Date(Date.now() + Number(seconds) * 1000) : null;

@Injectable()
export class MicrosoftOAuth {
  authUrl(app: App, state: string, loginHint?: string | null) {
    const url = new URL(`${authority(app.tenant)}/authorize`);
    url.searchParams.set('client_id', app.clientId);
    url.searchParams.set('redirect_uri', app.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('response_mode', 'query');
    url.searchParams.set('scope', MICROSOFT_CALENDAR_SCOPES.join(' '));
    url.searchParams.set('prompt', 'select_account');
    url.searchParams.set('state', state);
    if (loginHint) url.searchParams.set('login_hint', loginHint);
    return url.toString();
  }

  private async token(app: App, params: Record<string, string>, what: string) {
    try {
      const { data } = await axios.post(
        `${authority(app.tenant)}/token`,
        new URLSearchParams({
          client_id: app.clientId,
          client_secret: app.clientSecret,
          scope: MICROSOFT_CALENDAR_SCOPES.join(' '),
          ...params,
        }),
        { timeout: 15_000 },
      );
      return {
        accessToken: data.access_token,
        // Microsoft rotates refresh tokens: keep the newest.
        refreshToken: data.refresh_token ?? null,
        expiresAt: expiry(data.expires_in),
        scopes: data.scope ?? null,
      } satisfies OAuthTokens;
    } catch (error) {
      throw providerError(error, what);
    }
  }

  exchangeCode(app: App, code: string) {
    return this.token(
      app,
      {
        grant_type: 'authorization_code',
        code,
        redirect_uri: app.redirectUri,
      },
      'Microsoft sign-in',
    );
  }

  refresh(app: App, refreshToken: string) {
    return this.token(
      app,
      { grant_type: 'refresh_token', refresh_token: refreshToken },
      'Microsoft token refresh',
    );
  }

  async account(accessToken: string): Promise<{ id: string; email: string }> {
    try {
      const { data } = await axios.get('https://graph.microsoft.com/v1.0/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
        params: { $select: 'id,mail,userPrincipalName' },
        timeout: 15_000,
      });
      return {
        id: String(data.id),
        email: String(data.mail ?? data.userPrincipalName ?? ''),
      };
    } catch (error) {
      throw providerError(error, 'Microsoft account');
    }
  }
}
