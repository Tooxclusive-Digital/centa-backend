import { Injectable } from '@nestjs/common';
import axios from 'axios';

import type { OAuthTokens } from '../google/google-oauth';
import {
  isReconnectCode,
  providerError,
  ProviderError,
} from '../provider-error';

/**
 * Post to channels (public ones without joining), list channels to pick
 * from, and find people by email to message them directly.
 */
export const SLACK_BOT_SCOPES = [
  'chat:write',
  'chat:write.public',
  'channels:read',
  'groups:read',
  'im:write',
  'users:read',
  'users:read.email',
];

type App = { clientId: string; clientSecret: string; redirectUri: string };

export type SlackInstall = OAuthTokens & {
  teamId: string;
  teamName: string;
  botUserId: string | null;
};

export type SlackChannel = { id: string; name: string; isPrivate: boolean };

export type SlackBlock = Record<string, unknown>;

@Injectable()
export class SlackClient {
  authUrl(app: App, state: string) {
    const url = new URL('https://slack.com/oauth/v2/authorize');
    url.searchParams.set('client_id', app.clientId);
    url.searchParams.set('scope', SLACK_BOT_SCOPES.join(','));
    url.searchParams.set('redirect_uri', app.redirectUri);
    url.searchParams.set('state', state);
    return url.toString();
  }

  /** Slack answers 200 with ok: false; this throws for those too. */
  private async call<T>(
    method: string,
    params: Record<string, unknown>,
    token?: string,
    form = false,
  ): Promise<T> {
    let data: { ok?: boolean; error?: string } & T;
    try {
      const response = await axios.post(
        `https://slack.com/api/${method}`,
        form
          ? new URLSearchParams(params as Record<string, string>)
          : JSON.stringify(params),
        {
          timeout: 15_000,
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            'Content-Type': form
              ? 'application/x-www-form-urlencoded'
              : 'application/json; charset=utf-8',
          },
        },
      );
      data = response.data;
    } catch (error) {
      throw providerError(error, `Slack ${method}`);
    }
    if (!data?.ok) {
      const code = data?.error ?? 'unknown_error';
      throw new ProviderError(
        `Slack ${method}: ${code}`,
        200,
        code,
        isReconnectCode(code),
      );
    }
    return data;
  }

  private install(data: Record<string, any>): SlackInstall {
    return {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? null,
      expiresAt:
        data.expires_in !== undefined
          ? new Date(Date.now() + Number(data.expires_in) * 1000)
          : null,
      scopes: data.scope ?? null,
      teamId: data.team?.id ?? '',
      teamName: data.team?.name ?? 'Slack',
      botUserId: data.bot_user_id ?? null,
    };
  }

  async exchangeCode(app: App, code: string): Promise<SlackInstall> {
    const data = await this.call<Record<string, any>>(
      'oauth.v2.access',
      {
        client_id: app.clientId,
        client_secret: app.clientSecret,
        code,
        redirect_uri: app.redirectUri,
      },
      undefined,
      true,
    );
    return this.install(data);
  }

  /** Only for apps with token rotation switched on. */
  async refresh(app: App, refreshToken: string): Promise<SlackInstall> {
    const data = await this.call<Record<string, any>>(
      'oauth.v2.access',
      {
        client_id: app.clientId,
        client_secret: app.clientSecret,
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
      },
      undefined,
      true,
    );
    return this.install(data);
  }

  async channels(token: string): Promise<SlackChannel[]> {
    const out: SlackChannel[] = [];
    let cursor: string | undefined;
    for (let page = 0; page < 10; page++) {
      const data = await this.call<{
        channels: { id: string; name: string; is_private?: boolean }[];
        response_metadata?: { next_cursor?: string };
      }>(
        'conversations.list',
        {
          types: 'public_channel,private_channel',
          exclude_archived: 'true',
          limit: '200',
          ...(cursor ? { cursor } : {}),
        },
        token,
        true,
      );
      out.push(
        ...data.channels.map((c) => ({
          id: c.id,
          name: c.name,
          isPrivate: Boolean(c.is_private),
        })),
      );
      cursor = data.response_metadata?.next_cursor || undefined;
      if (!cursor) break;
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
  }

  /** The person's Slack user ID, or null when nobody has that email. */
  async userIdByEmail(token: string, email: string): Promise<string | null> {
    try {
      const data = await this.call<{ user: { id: string } }>(
        'users.lookupByEmail',
        { email },
        token,
        true,
      );
      return data.user.id;
    } catch (error) {
      if (error instanceof ProviderError && error.code === 'users_not_found') {
        return null;
      }
      throw error;
    }
  }

  /** A channel ID, or a user ID for a direct message from the app. */
  async post(
    token: string,
    channel: string,
    message: { text: string; blocks?: SlackBlock[] },
  ) {
    await this.call(
      'chat.postMessage',
      {
        channel,
        text: message.text,
        blocks: message.blocks,
        unfurl_links: false,
      },
      token,
    );
  }

  async revoke(token: string) {
    try {
      await this.call('auth.revoke', {}, token, true);
    } catch {
      // Already uninstalled.
    }
  }
}
