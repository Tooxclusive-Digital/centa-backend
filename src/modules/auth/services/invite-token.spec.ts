import { JwtService } from '@nestjs/jwt';

import { decodeInviteToken } from './invite-token';

const jwt = new JwtService({ secret: 'test-secret' });

describe('invite tokens', () => {
  it('accepts an invite', () => {
    const token = jwt.sign({
      purpose: 'invite',
      email: 'New@Example.com',
      company_id: 'c1',
      companyRoleId: 'r1',
      name: 'New Person',
    });
    expect(decodeInviteToken(jwt, token)).toEqual({
      email: 'new@example.com',
      company_id: 'c1',
      companyRoleId: 'r1',
      name: 'New Person',
    });
  });

  it('accepts an older invite sent before the purpose marker', () => {
    const token = jwt.sign({
      email: 'a@b.co',
      company_id: 'c1',
      companyRoleId: 'r1',
    });
    expect(decodeInviteToken(jwt, token).company_id).toBe('c1');
  });

  it('refuses a sign-in token, which uses the same key', () => {
    const token = jwt.sign({ sub: 'user-1', email: 'a@b.co' });
    expect(() => decodeInviteToken(jwt, token)).toThrow(
      'Invalid or expired invitation.',
    );
  });

  it('refuses an expired or forged token', () => {
    const expired = jwt.sign(
      {
        purpose: 'invite',
        email: 'a@b.co',
        company_id: 'c1',
        companyRoleId: 'r1',
      },
      { expiresIn: -10 },
    );
    expect(() => decodeInviteToken(jwt, expired)).toThrow();
    const forged = new JwtService({ secret: 'other' }).sign({
      purpose: 'invite',
      email: 'a@b.co',
      company_id: 'c1',
      companyRoleId: 'r1',
    });
    expect(() => decodeInviteToken(jwt, forged)).toThrow();
  });
});
