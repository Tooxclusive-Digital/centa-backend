import { BadRequestException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';

/**
 * Every token is signed with the same key, so each says what it's for and
 * opens only that. Invites are marked too: see `invite-token.ts`.
 */
export const TOKEN_PURPOSE = {
  /** A signed-in session. */
  access: 'access',
  /** A CentaHR support session, tied to a company's grant. */
  support: 'support',
  /** Waiting for the code emailed at sign-in. */
  signInCode: 'sign_in_code',
  passwordReset: 'password_reset',
  offer: 'offer',
  onboarding: 'onboarding',
} as const;

type Payload = Record<string, unknown>;

/** Whether a token opens the app: a session, or a support session. */
export function opensTheApp(payload: Payload): boolean {
  if (typeof payload.sub !== 'string') return false;
  // Support sessions started before they were marked name their grant.
  const support = Boolean(payload.act && payload.gid);
  if (support) {
    return !payload.purpose || payload.purpose === TOKEN_PURPOSE.support;
  }
  return !payload.act && payload.purpose === TOKEN_PURPOSE.access;
}

/** The account waiting to enter its sign-in code. */
export async function accountAwaitingCode(
  jwt: JwtService,
  token: unknown,
  secret: string | undefined,
): Promise<string> {
  try {
    const payload = await jwt.verifyAsync<Payload>(token as string, { secret });
    if (
      payload.purpose === TOKEN_PURPOSE.signInCode &&
      typeof payload.sub === 'string'
    ) {
      return payload.sub;
    }
  } catch {
    // Expired, or not one of ours.
  }
  throw new BadRequestException('This sign-in has expired. Sign in again.');
}
