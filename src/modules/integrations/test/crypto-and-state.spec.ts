import { randomBytes } from 'crypto';

import { hashToken, randomToken, TokenCipher } from '../crypto/token-cipher';
import {
  createOAuthState,
  InvalidOAuthStateError,
  readOAuthState,
  STATE_MAX_AGE_MS,
} from '../oauth/oauth-state';

describe('TokenCipher', () => {
  const key = randomBytes(32).toString('base64');

  it('round-trips, and never stores the token as written', () => {
    const cipher = new TokenCipher(key);
    const stored = cipher.encrypt('ya29.secret-token');
    expect(stored).not.toContain('secret-token');
    expect(stored.startsWith('v1.')).toBe(true);
    expect(cipher.decrypt(stored)).toBe('ya29.secret-token');
  });

  it('gives a different ciphertext each time', () => {
    const cipher = new TokenCipher(key);
    expect(cipher.encrypt('same')).not.toBe(cipher.encrypt('same'));
  });

  it('refuses a tampered or foreign token', () => {
    const cipher = new TokenCipher(key);
    const [v, iv, tag, body] = cipher.encrypt('token').split('.');
    const flipped = Buffer.from(body, 'base64url');
    flipped[0] ^= 1;
    expect(() =>
      cipher.decrypt([v, iv, tag, flipped.toString('base64url')].join('.')),
    ).toThrow();
    const other = new TokenCipher(randomBytes(32).toString('base64'));
    expect(() => other.decrypt(cipher.encrypt('token'))).toThrow();
  });

  it('needs a 32-byte key', () => {
    expect(() => new TokenCipher(randomBytes(16).toString('base64'))).toThrow(
      /32 bytes/,
    );
  });

  it('hashes feed tokens the same way every time', () => {
    const token = randomToken();
    expect(token).toMatch(/^[A-Za-z0-9_-]{32}$/);
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).not.toBe(hashToken(randomToken()));
  });
});

describe('OAuth state', () => {
  const secret = 'state-secret';
  const payload = {
    provider: 'google_calendar',
    companyId: 'c1',
    userId: 'u1',
    returnTo: 'https://app.centahr.com/dashboard/settings/profile',
  };

  it('reads back who started the connection', () => {
    const state = createOAuthState(secret, payload);
    expect(readOAuthState(secret, state, 'google_calendar')).toMatchObject(
      payload,
    );
  });

  it('refuses a changed payload, another secret, or another provider', () => {
    const state = createOAuthState(secret, payload);
    const [body, sig] = state.split('.');
    const forged = Buffer.from(
      JSON.stringify({
        ...JSON.parse(Buffer.from(body, 'base64url').toString()),
        userId: 'u2',
      }),
    ).toString('base64url');
    expect(() =>
      readOAuthState(secret, `${forged}.${sig}`, 'google_calendar'),
    ).toThrow(InvalidOAuthStateError);
    expect(() => readOAuthState('other', state, 'google_calendar')).toThrow(
      InvalidOAuthStateError,
    );
    expect(() => readOAuthState(secret, state, 'slack')).toThrow(
      /another integration/,
    );
    expect(() => readOAuthState(secret, undefined, 'slack')).toThrow(
      InvalidOAuthStateError,
    );
  });

  it('expires after ten minutes', () => {
    const start = Date.now();
    const state = createOAuthState(secret, payload, start);
    expect(() =>
      readOAuthState(
        secret,
        state,
        'google_calendar',
        start + STATE_MAX_AGE_MS - 1,
      ),
    ).not.toThrow();
    expect(() =>
      readOAuthState(
        secret,
        state,
        'google_calendar',
        start + STATE_MAX_AGE_MS + 1,
      ),
    ).toThrow(/expired/);
  });
});
