import { Injectable } from '@nestjs/common';
import axios from 'axios';

import { providerError } from '../provider-error';

/** Only what calendar sync needs: events on the person's own calendars. */
export const GOOGLE_CALENDAR_SCOPES = [
  'openid',
  'email',
  'https://www.googleapis.com/auth/calendar.events',
];

type App = { clientId: string; clientSecret: string; redirectUri: string };

export type OAuthTokens = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
  scopes: string | null;
};

const expiry = (seconds: unknown) =>
  typeof seconds === 'number' ? new Date(Date.now() + seconds * 1000) : null;

@Injectable()
export class GoogleOAuth {
  authUrl(app: App, state: string, loginHint?: string | null) {
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.searchParams.set('client_id', app.clientId);
    url.searchParams.set('redirect_uri', app.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('scope', GOOGLE_CALENDAR_SCOPES.join(' '));
    // A refresh token every time, so a reconnect always works.
    url.searchParams.set('access_type', 'offline');
    url.searchParams.set('prompt', 'consent');
    url.searchParams.set('include_granted_scopes', 'true');
    url.searchParams.set('state', state);
    if (loginHint) url.searchParams.set('login_hint', loginHint);
    return url.toString();
  }

  async exchangeCode(app: App, code: string): Promise<OAuthTokens> {
    try {
      const { data } = await axios.post(
        'https://oauth2.googleapis.com/token',
        new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          client_id: app.clientId,
          client_secret: app.clientSecret,
          redirect_uri: app.redirectUri,
        }),
        { timeout: 15_000 },
      );
      return {
        accessToken: data.access_token,
        refreshToken: data.refresh_token ?? null,
        expiresAt: expiry(data.expires_in),
        scopes: data.scope ?? null,
      };
    } catch (error) {
      throw providerError(error, 'Google sign-in');
    }
  }

  async refresh(app: App, refreshToken: string): Promise<OAuthTokens> {
    try {
      const { data } = await axios.post(
        'https://oauth2.googleapis.com/token',
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: app.clientId,
          client_secret: app.clientSecret,
        }),
        { timeout: 15_000 },
      );
      return {
        accessToken: data.access_token,
        refreshToken: data.refresh_token ?? null,
        expiresAt: expiry(data.expires_in),
        scopes: data.scope ?? null,
      };
    } catch (error) {
      throw providerError(error, 'Google token refresh');
    }
  }

  async account(accessToken: string): Promise<{ id: string; email: string }> {
    try {
      const { data } = await axios.get(
        'https://openidconnect.googleapis.com/v1/userinfo',
        {
          headers: { Authorization: `Bearer ${accessToken}` },
          timeout: 15_000,
        },
      );
      return { id: String(data.sub), email: String(data.email ?? '') };
    } catch (error) {
      throw providerError(error, 'Google account');
    }
  }

  /** Best effort: Google forgets the grant, so CentaHR disappears from the account. */
  async revoke(token: string) {
    try {
      await axios.post(
        'https://oauth2.googleapis.com/revoke',
        new URLSearchParams({ token }),
        { timeout: 10_000 },
      );
    } catch {
      // Already revoked, or Google is down: the tokens are deleted anyway.
    }
  }
}
