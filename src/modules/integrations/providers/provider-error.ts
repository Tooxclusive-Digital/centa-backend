import { isAxiosError } from 'axios';

/**
 * A failed call to Google, Microsoft or Slack. `reconnect` means the
 * person must sign in again (revoked access, expired refresh token).
 */
export class ProviderError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    readonly code: string | null,
    readonly reconnect = false,
  ) {
    super(message);
  }
}

const RECONNECT_CODES = new Set([
  'invalid_grant',
  'invalid_auth',
  'token_revoked',
  'token_expired',
  'account_inactive',
  'not_authed',
  'interaction_required',
  'unauthorized_client',
]);

/** Turns an HTTP failure into a ProviderError with a readable message. */
export function providerError(error: unknown, what: string): ProviderError {
  if (error instanceof ProviderError) return error;
  if (isAxiosError(error)) {
    const status = error.response?.status ?? null;
    const data = error.response?.data as
      | {
          error?: string | { message?: string; code?: string; status?: string };
          error_description?: string;
          message?: string;
        }
      | undefined;
    const code =
      typeof data?.error === 'string'
        ? data.error
        : (data?.error?.code ?? data?.error?.status ?? null);
    const detail =
      data?.error_description ??
      (typeof data?.error === 'object' ? data?.error?.message : undefined) ??
      data?.message ??
      error.message;
    return new ProviderError(
      `${what}: ${detail}`,
      status,
      code ? String(code) : null,
      RECONNECT_CODES.has(String(code)) || status === 401,
    );
  }
  return new ProviderError(
    `${what}: ${(error as Error)?.message ?? 'unknown error'}`,
    null,
    null,
  );
}

export const isReconnectCode = (code: string | null | undefined) =>
  Boolean(code && RECONNECT_CODES.has(code));

/** 404 or 410: the thing is already gone. */
export const isGone = (error: unknown) =>
  (error instanceof ProviderError &&
    (error.status === 404 || error.status === 410)) ||
  (isAxiosError(error) &&
    (error.response?.status === 404 || error.response?.status === 410));
