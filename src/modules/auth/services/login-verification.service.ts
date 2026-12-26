import { BadRequestException, Injectable } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { users } from '../schema';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { EmailVerificationService } from 'src/modules/notification/services/email-verification.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { randomInt } from 'crypto';
import { CacheService } from 'src/common/cache/cache.service';
import { accountAwaitingCode } from './token-purpose';

/** Tries at a sign-in code before an account has to wait. */
const TRIES_ALLOWED = 10;
const triesKey = (userId: string) => `sign-in-code:${userId}`;

@Injectable()
export class LoginVerificationService {
  constructor(
    @Inject(DRIZZLE) private db: db,
    private readonly emailVerificationService: EmailVerificationService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly cache: CacheService,
  ) {}

  /** Emails the code for a sign-in. Only the inbox ever gets it. */
  async sendCode(userId: string): Promise<void> {
    const code = randomInt(100_000, 1_000_000).toString();
    const expires_at = new Date(Date.now() + 1000 * 60 * 10); // valid for 10 mins

    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, userId));

    if (!user) {
      throw new BadRequestException('User not found.');
    }

    await this.db
      .update(users)
      .set({
        verificationCode: code,
        verificationCodeExpiresAt: expires_at,
      })
      .where(eq(users.id, user.id))
      .execute();

    await this.emailVerificationService.sendVerifyLogin(user.email, code);
  }

  /** Another code for the same sign-in, for whoever holds its token. */
  async resendCode(tempToken: string) {
    await this.sendCode(await this.accountFor(tempToken));
    return { message: 'We’ve emailed you a new code.' };
  }

  accountFor(tempToken: string) {
    return accountAwaitingCode(
      this.jwtService,
      tempToken,
      this.configService.get<string>('JWT_SECRET'),
    );
  }

  /**
   * Counts a try at the account's code, before looking at the code. New
   * codes share the same count.
   */
  async countTry(userId: string): Promise<void> {
    const tries = await this.cache.count(triesKey(userId), 15 * 60);
    if (tries > TRIES_ALLOWED) {
      throw new BadRequestException(
        'Too many wrong codes. Wait 15 minutes, then sign in again.',
      );
    }
  }

  clearTries(userId: string) {
    return this.cache.resetCount(triesKey(userId));
  }
}
