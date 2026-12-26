import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import { TOKEN_PURPOSE } from './token-purpose';

/** How long one support session lasts before support starts another. */
export const SUPPORT_SESSION_SECONDS = 30 * 60;

@Injectable()
export class TokenGeneratorService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Generates an access token and a refresh token for a given user.
   *
   * @param user - The user object containing user details.
   * @returns An object containing the generated access token and refresh token.
   *
   * @remarks
   * - The access token is generated with a short expiration time (e.g., 1 hour).
   * - The refresh token is generated with a longer expiration time (e.g., 7 days).
   * - Both tokens are signed using the JWT secret from the configuration service.
   */

  async generateToken(user: { id: string; email: string }) {
    // Get payload from user
    const payload = {
      sub: user.id,
      email: user.email,
      purpose: TOKEN_PURPOSE.access,
    };

    // Generate Access Token (short expiration)
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: `${this.configService.get<number>('JWT_EXPIRATION')}s`, // Access token expires quickly (e.g., 1 hour)
    });

    // Generate Refresh Token (longer expiration)
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'), // Use a different secret for refresh token
      expiresIn: `${this.configService.get<number>('JWT_REFRESH_EXPIRATION')}s`, // Refresh token expires longer (e.g., 7 days)
    });

    return { accessToken, refreshToken };
  }

  /**
   * A CentaHR support session: acts as the account holder, and names the
   * support operator (`act`) and the company's grant (`gid`). The guard
   * checks the grant on every request, so ending it ends the session at
   * once. 30 minutes, and never refreshed: support starts a new session.
   */
  async generateSupportToken(params: {
    user: { id: string; email: string };
    actingAdminId: string;
    grantId: string;
  }) {
    return this.jwtService.sign(
      {
        sub: params.user.id,
        email: params.user.email,
        act: params.actingAdminId,
        gid: params.grantId,
        purpose: TOKEN_PURPOSE.support,
      },
      {
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: SUPPORT_SESSION_SECONDS,
      },
    );
  }

  /** Held while someone enters their emailed code. It opens nothing else. */
  async generateTempToken(user: { id: string; email: string }) {
    const payload = {
      sub: user.id,
      email: user.email,
      purpose: TOKEN_PURPOSE.signInCode,
    };
    return this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: `60m`,
    });
  }
}
