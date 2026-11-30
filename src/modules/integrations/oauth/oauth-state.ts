import * as crypto from 'crypto';

/** Who started a connection, carried through the provider and back. */
export type OAuthStatePayload = {
  provider: string;
  companyId: string;
  userId: string;
  /** Where the person goes afterwards when the page isn't a popup. */
  returnTo: string | null;
  ts: number;
  nonce: string;
};

/** Ten minutes to finish signing in. */
export const STATE_MAX_AGE_MS = 10 * 60 * 1000;

const sign = (secret: string, payload: string) =>
  crypto.createHmac('sha256', secret).update(payload).digest('base64url');

export function createOAuthState(
  secret: string,
  payload: Omit<OAuthStatePayload, 'ts' | 'nonce'>,
  now = Date.now(),
): string {
  const full: OAuthStatePayload = {
    ...payload,
    ts: now,
    nonce: crypto.randomBytes(12).toString('hex'),
  };
  const body = Buffer.from(JSON.stringify(full)).toString('base64url');
  return `${body}.${sign(secret, body)}`;
}

export class InvalidOAuthStateError extends Error {}

/**
 * Checks the signature (in constant time), the age and the provider, and
 * returns who started the connection.
 */
export function readOAuthState(
  secret: string,
  state: string | undefined,
  provider: string,
  now = Date.now(),
): OAuthStatePayload {
  const [body, signature] = (state ?? '').split('.');
  if (!body || !signature) throw new InvalidOAuthStateError('Missing state');

  const expected = Buffer.from(sign(secret, body));
  const given = Buffer.from(signature);
  if (
    expected.length !== given.length ||
    !crypto.timingSafeEqual(expected, given)
  ) {
    throw new InvalidOAuthStateError('State signature mismatch');
  }

  let payload: OAuthStatePayload;
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    throw new InvalidOAuthStateError('Unreadable state');
  }
  if (payload.provider !== provider) {
    throw new InvalidOAuthStateError('State is for another integration');
  }
  if (now - payload.ts > STATE_MAX_AGE_MS) {
    throw new InvalidOAuthStateError('State expired');
  }
  return payload;
}
