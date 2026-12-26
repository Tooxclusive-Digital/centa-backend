// password-reset.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import type { db } from 'src/drizzle/types/drizzle';
import { companyRoles, PasswordResetToken, users } from '../schema';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import * as bcrypt from 'bcryptjs';
// import { PasswordResetEmailService } from 'src/notification/services/password-reset.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PasswordResetEmailService } from 'src/modules/notification/services/password-reset.service';
import { AuditService } from 'src/modules/audit/audit.service';
import { decodeInviteToken } from './invite-token';
import { TOKEN_PURPOSE } from './token-purpose';

@Injectable()
export class PasswordResetService {
  constructor(
    @Inject(DRIZZLE) private db: db,
    private readonly passwordResetEmailService: PasswordResetEmailService,
    private configService: ConfigService,
    private jwtService: JwtService,
    private readonly auditService: AuditService,
  ) {}

  /** Emails a reset link. Only the inbox ever gets it. */
  async sendResetLink(email: string) {
    const token = this.jwtService.sign(
      { email, purpose: TOKEN_PURPOSE.passwordReset },
      { expiresIn: '24h' },
    );
    const expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const user = await this.db
      .select({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        role: companyRoles.name,
      })
      .from(users)
      .innerJoin(companyRoles, eq(users.companyRoleId, companyRoles.id))

      .where(eq(users.email, email));

    if (!user || user.length === 0) {
      throw new BadRequestException('User does not exist.');
    }

    let inviteLink = '';

    if (user[0].role === 'employee') {
      inviteLink = `${this.configService.get(
        'EMPLOYEE_PORTAL_URL',
      )}/reset-password/${token}`;
    } else {
      inviteLink = `${this.configService.get(
        'CLIENT_URL',
      )}/reset-password/${token}`;
    }

    await this.passwordResetEmailService.sendPasswordResetEmail(
      email,
      user[0].firstName || 'User',
      inviteLink,
    );

    const existingToken = await this.db
      .select()
      .from(PasswordResetToken)
      .where(eq(PasswordResetToken.user_id, user[0].id));

    if (existingToken.length > 0) {
      await this.db
        .update(PasswordResetToken)
        .set({
          token,
          expires_at,
          is_used: false,
        })
        .where(eq(PasswordResetToken.user_id, user[0].id))
        .execute();
    } else {
      await this.db
        .insert(PasswordResetToken)
        .values({
          user_id: user[0].id,
          token,
          expires_at,
          is_used: false,
        })
        .execute();
    }

    return { message: 'We’ve emailed you a link to reset your password.' };
  }

  /**
   * Handles the resetting of a user's password
   *
   * The resetPassword method takes a token and a new password as arguments and resets the user's password.
   * The method first checks if the token is valid.
   * If the token is not valid, the method throws an exception.
   * If the token has already been used, the method throws an exception.
   * If the token has expired, the method throws an exception.
   * If the token is valid, the method retrieves the user's email from the token,
   * updates the user's password in the database, marks the token as used, and returns the user's email.
   *
   * @param token  The password reset token
   * @param password  The new password
   * @returns {Promise<string{}>}  The user's email
   */

  async resetPassword(
    token: string,
    password: string,
    ip: string,
  ): Promise<{ message: string }> {
    const existingToken = await this.db
      .select()
      .from(PasswordResetToken)
      .where(eq(PasswordResetToken.token, token));

    if (existingToken.length === 0) {
      throw new BadRequestException('Token is not valid.');
    }

    if (existingToken[0].is_used) {
      throw new BadRequestException('Token has already been used.');
    }

    if (existingToken[0].expires_at < new Date()) {
      throw new BadRequestException('Token has expired.');
    }

    try {
      await this.jwtService.verifyAsync(token);
    } catch {
      throw new BadRequestException('Token has expired.');
    }

    await this.db
      .update(users)
      .set({
        password: await bcrypt.hash(password, 10),
      })
      .where(eq(users.id, existingToken[0].user_id))
      .execute();

    await this.db
      .update(PasswordResetToken)
      .set({ is_used: true })
      .where(eq(PasswordResetToken.token, token))
      .execute();

    // Log Password Reset
    await this.auditService.logAction({
      action: 'Password Reset',
      entity: 'Authentication',
      userId: existingToken[0].user_id,
      details: 'User password reset successfully',
      ipAddress: ip,
    });

    return {
      message: 'Password reset successful',
    };
  }

  /** Sets an invitee's first password. Works once, for an unverified invitee. */
  async invitationPasswordReset(token: string, password: string) {
    const { email, company_id } = decodeInviteToken(this.jwtService, token);

    const [user] = await this.db
      .select({ id: users.id, isVerified: users.isVerified })
      .from(users)
      .where(and(eq(users.email, email), eq(users.companyId, company_id)))
      .limit(1)
      .execute();
    if (!user) {
      throw new BadRequestException('Invalid or expired invitation.');
    }
    if (user.isVerified) {
      throw new BadRequestException(
        'This account already has a password. Sign in, or reset it from the login page.',
      );
    }

    await this.db
      .update(users)
      .set({
        password: await bcrypt.hash(password, 10),
        isVerified: true,
      })
      .where(eq(users.id, user.id))
      .execute();

    return {
      message: 'Password reset successful',
    };
  }
}
