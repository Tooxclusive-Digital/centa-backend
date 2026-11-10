import { BadRequestException } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';

export type InviteToken = {
  email: string;
  company_id: string;
  companyRoleId: string;
  name?: string;
};

/**
 * Reads an invite link's token. Sign-in tokens use the same key, so this
 * only accepts invite tokens: marked as one, or older invites, which carry a
 * company and role and never a user (`sub`).
 */
export function decodeInviteToken(jwt: JwtService, token: string): InviteToken {
  let decoded: Record<string, unknown>;
  try {
    decoded = jwt.verify(token);
  } catch {
    throw new BadRequestException('Invalid or expired invitation.');
  }
  const looksLikeInvite =
    decoded.purpose === 'invite' ||
    (!decoded.purpose &&
      !decoded.sub &&
      typeof decoded.company_id === 'string' &&
      typeof decoded.companyRoleId === 'string');
  if (!looksLikeInvite || typeof decoded.email !== 'string') {
    throw new BadRequestException('Invalid or expired invitation.');
  }
  return {
    email: decoded.email.toLowerCase(),
    company_id: decoded.company_id as string,
    companyRoleId: decoded.companyRoleId as string,
    name: typeof decoded.name === 'string' ? decoded.name : undefined,
  };
}
