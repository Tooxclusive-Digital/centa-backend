import { Injectable } from '@nestjs/common';
import axios, { isAxiosError, type AxiosRequestConfig } from 'axios';

import { ProviderError } from '../provider-error';

/** SalesCenta's Phase 2 API (workspace/docs/unification/phase-2-api.md). */

type App = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  apiUrl: string;
  appUrl: string;
};

export type SalesCentaUser = {
  userId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  isOwner: boolean;
  role: { name: string; displayName: string | null } | null;
  storeIds: string[];
  roleSetByHandAt: string | null;
  externalId: string | null;
};

export type SalesCentaStore = { id: string; name: string; isDefault: boolean };
export type SalesCentaRole = {
  name: string;
  displayName: string | null;
  isSystem: boolean;
};

export type SalesCentaFigures = {
  userId: string;
  dealsWon: number;
  valueWon: { amountMinor: number; currency: string } | null;
  followUpsDone: number;
  followUpsDoneOnTime: number;
  bookingsCompleted: number;
  salesMade: { amountMinor: number; currency: string } | null;
};

export type OffboardResult = {
  openDeals: number;
  openFollowUps: number;
  handedTo: { userId: string; name: string } | null;
};

/** Codes from the contract that CentaHR acts on. */
const RECONNECT = new Set(['connection_revoked']);
/** SalesCenta errors that retrying won't fix. */
export const FINAL_CODES: ReadonlySet<string> = new Set([
  'already_elsewhere',
  'owner_protected',
  'not_found',
  // A role or store that doesn't exist, or another bad field.
  'invalid_value',
]);

export const isFinal = (error: unknown) =>
  error instanceof ProviderError && FINAL_CODES.has(error.code ?? '');

function salesCentaError(error: unknown, what: string): ProviderError {
  if (error instanceof ProviderError) return error;
  if (isAxiosError(error)) {
    const status = error.response?.status ?? null;
    const body = error.response?.data as
      | { error?: { code?: string; message?: string } }
      | undefined;
    const fallback: Record<number, string> = {
      401: 'connection_revoked',
      404: 'not_found',
      422: 'invalid_value',
    };
    const code =
      body?.error?.code ?? (status ? fallback[status] : null) ?? null;
    return new ProviderError(
      `${what}: ${body?.error?.message ?? error.message}`,
      status,
      code,
      RECONNECT.has(code ?? '') || status === 401,
    );
  }
  return new ProviderError(`${what}: ${String(error)}`, null, null);
}

@Injectable()
export class SalesCentaClient {
  /** The owner approves in SalesCenta's admin app. */
  authUrl(app: App, state: string) {
    const url = new URL(`${app.appUrl}/connect/centahr`);
    url.searchParams.set('client_id', app.clientId);
    url.searchParams.set('redirect_uri', app.redirectUri);
    url.searchParams.set('state', state);
    return url.toString();
  }

  async exchangeCode(app: App, code: string) {
    try {
      const { data } = await axios.post(
        `${app.apiUrl}/api/integrations/centahr/token`,
        {
          client_id: app.clientId,
          client_secret: app.clientSecret,
          code,
          redirect_uri: app.redirectUri,
        },
        { timeout: 15_000 },
      );
      return {
        connectionKey: String(data.connection_key),
        company: {
          id: String(data.company?.id ?? ''),
          name: String(data.company?.name ?? 'SalesCenta'),
        },
      };
    } catch (error) {
      throw salesCentaError(error, 'SalesCenta sign-in');
    }
  }

  private async call<T>(
    app: Pick<App, 'apiUrl'>,
    key: string,
    what: string,
    config: AxiosRequestConfig & { idempotencyKey?: string },
  ): Promise<T> {
    const { idempotencyKey, ...rest } = config;
    try {
      const { data } = await axios.request<T>({
        ...rest,
        baseURL: `${app.apiUrl}/api/integrations/centahr`,
        timeout: 20_000,
        headers: {
          Authorization: `Bearer ${key}`,
          ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
        },
      });
      return data;
    } catch (error) {
      throw salesCentaError(error, what);
    }
  }

  staff(app: Pick<App, 'apiUrl'>, key: string) {
    return this.call<SalesCentaUser[]>(app, key, 'SalesCenta staff', {
      method: 'GET',
      url: '/staff',
    });
  }

  stores(app: Pick<App, 'apiUrl'>, key: string) {
    return this.call<SalesCentaStore[]>(app, key, 'SalesCenta stores', {
      method: 'GET',
      url: '/stores',
    });
  }

  roles(app: Pick<App, 'apiUrl'>, key: string) {
    return this.call<SalesCentaRole[]>(app, key, 'SalesCenta roles', {
      method: 'GET',
      url: '/roles',
    });
  }

  openWork(app: Pick<App, 'apiUrl'>, key: string, userId: string) {
    return this.call<{ openDeals: number; openFollowUps: number }>(
      app,
      key,
      'SalesCenta open work',
      { method: 'GET', url: `/staff/${encodeURIComponent(userId)}/open-work` },
    );
  }

  figures(app: Pick<App, 'apiUrl'>, key: string, from: string, to: string) {
    return this.call<SalesCentaFigures[]>(app, key, 'SalesCenta figures', {
      method: 'GET',
      url: '/figures',
      params: { from, to },
    });
  }

  createStaff(
    app: Pick<App, 'apiUrl'>,
    key: string,
    idempotencyKey: string,
    body: {
      externalId: string;
      email: string;
      firstName: string;
      lastName: string;
      role: string;
      storeIds: string[];
    },
  ) {
    return this.call<{
      userId: string;
      status: 'invited' | 'linked_existing' | 'reactivated';
    }>(app, key, 'SalesCenta add staff', {
      method: 'POST',
      url: '/staff',
      data: body,
      idempotencyKey,
    });
  }

  updateStaff(
    app: Pick<App, 'apiUrl'>,
    key: string,
    idempotencyKey: string,
    userId: string,
    body: Partial<{
      role: string;
      storeIds: string[];
      firstName: string;
      lastName: string;
      email: string;
    }>,
  ) {
    return this.call<unknown>(app, key, 'SalesCenta change staff', {
      method: 'PATCH',
      url: `/staff/${encodeURIComponent(userId)}`,
      data: body,
      idempotencyKey,
    });
  }

  links(
    app: Pick<App, 'apiUrl'>,
    key: string,
    idempotencyKey: string,
    links: { userId: string; externalId: string | null }[],
  ) {
    return this.call<unknown>(app, key, 'SalesCenta links', {
      method: 'POST',
      url: '/links',
      data: { links },
      idempotencyKey,
    });
  }

  offboard(
    app: Pick<App, 'apiUrl'>,
    key: string,
    idempotencyKey: string,
    userId: string,
    body: {
      handoverToUserId: string | null;
      reason: string;
      effectiveAt: string;
    },
  ) {
    return this.call<OffboardResult>(app, key, 'SalesCenta offboard', {
      method: 'POST',
      url: `/staff/${encodeURIComponent(userId)}/offboard`,
      data: body,
      idempotencyKey,
    });
  }

  async disconnect(app: Pick<App, 'apiUrl'>, key: string) {
    try {
      await this.call(app, key, 'SalesCenta disconnect', {
        method: 'DELETE',
        url: '/connection',
      });
    } catch {
      // Already revoked: the key is deleted here either way.
    }
  }
}
