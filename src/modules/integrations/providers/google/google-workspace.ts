import { Injectable } from '@nestjs/common';
import axios from 'axios';
import * as crypto from 'crypto';

import type { WorkspaceServiceAccount } from '../../integrations.config';
import { providerError } from '../provider-error';

/** What a Workspace admin allows for CentaHR's service account. */
export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/calendar.events',
];

const b64url = (value: string | Buffer) =>
  Buffer.from(value).toString('base64url');

/** A signed request for a token acting as `subject` (RS256). */
export function delegationAssertion(
  account: WorkspaceServiceAccount,
  subject: string,
  scopes: string[],
  now = Math.floor(Date.now() / 1000),
) {
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(
    JSON.stringify({
      iss: account.clientEmail,
      sub: subject,
      scope: scopes.join(' '),
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    }),
  );
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(`${header}.${claims}`);
  const signature = signer.sign(account.privateKey).toString('base64url');
  return `${header}.${claims}.${signature}`;
}

/**
 * Google Workspace domain-wide delegation: once an admin authorises
 * CentaHR's service account in Google Admin, CentaHR can write to anyone's
 * calendar in that domain (used for out-of-office on approved leave).
 */
@Injectable()
export class GoogleWorkspaceDelegation {
  private readonly cache = new Map<string, { token: string; until: number }>();

  async accessTokenFor(account: WorkspaceServiceAccount, email: string) {
    const key = `${account.clientEmail}:${email.toLowerCase()}`;
    const hit = this.cache.get(key);
    if (hit && hit.until > Date.now() + 60_000) return hit.token;
    try {
      const { data } = await axios.post(
        'https://oauth2.googleapis.com/token',
        new URLSearchParams({
          grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
          assertion: delegationAssertion(account, email, WORKSPACE_SCOPES),
        }),
        { timeout: 15_000 },
      );
      this.cache.set(key, {
        token: data.access_token,
        until: Date.now() + Number(data.expires_in ?? 3600) * 1000,
      });
      return data.access_token as string;
    } catch (error) {
      throw providerError(error, 'Google Workspace delegation');
    }
  }
}
