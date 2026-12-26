import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { db } from 'src/drizzle/types/drizzle';
import { and, eq } from 'drizzle-orm';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companyRoles, users } from '../schema';
import { employees } from 'src/drizzle/schema';
import { supportAccessGrants } from 'src/modules/support-access/schema/support-access-grant.schema';
import { isLeaver } from 'src/modules/core/employees/employment-status';
import { PermissionsService } from '../permissions/permissions.service';
import { opensTheApp } from '../services/token-purpose';

@Injectable()
export class PrimaryGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    @Inject(DRIZZLE) private readonly db: db,
    private readonly permissionsService: PermissionsService,
  ) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) throw new UnauthorizedException();

    try {
      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });
      // Emailed links and sign-in codes use the same key.
      if (!opensTheApp(payload)) throw new UnauthorizedException();

      const user = await this.validate(payload);

      // `act` is only on a CentaHR support token, minted after the company
      // approved. The token shows a grant existed then; this checks it's
      // still live now, so ending access ends the session at once.
      if (payload.act) {
        await this.assertGrantLive(payload.gid, payload.act, user.id);
        request['user'] = {
          ...user,
          impersonatedBy: payload.act as string,
          supportGrantId: payload.gid as string,
        };
      } else {
        request['user'] = user;
      }
    } catch (error) {
      // An ended support session isn't an expired token: a refresh can't
      // revive it, and the client refreshes on 401, so it stays a 403.
      if (error instanceof ForbiddenException) throw error;
      throw new UnauthorizedException();
    }

    return true;
  }

  private async assertGrantLive(
    grantId: string | undefined,
    actingAdminId: string,
    userId: string,
  ) {
    const [grant] = grantId
      ? await this.db
          .select({
            accountUserId: supportAccessGrants.accountUserId,
            requestedBy: supportAccessGrants.requestedByAdminId,
            consentedAt: supportAccessGrants.consentedAt,
            sessionExpiresAt: supportAccessGrants.sessionExpiresAt,
            revokedAt: supportAccessGrants.revokedAt,
            deniedAt: supportAccessGrants.deniedAt,
          })
          .from(supportAccessGrants)
          .where(eq(supportAccessGrants.id, grantId))
          .limit(1)
          .execute()
      : [];
    const live =
      grant &&
      !grant.revokedAt &&
      !grant.deniedAt &&
      grant.consentedAt &&
      grant.sessionExpiresAt &&
      grant.sessionExpiresAt > new Date() &&
      grant.requestedBy === actingAdminId &&
      grant.accountUserId === userId;
    if (!live) {
      throw new ForbiddenException('This support session has ended.');
    }
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const headers = request.headers || request.raw?.headers || {};
    const authHeader = headers.authorization || headers.Authorization;

    if (!authHeader) return undefined;

    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : undefined;
  }

  private async validate(payload: { sub: string }) {
    const usersArray = await this.db
      .select({
        email: users.email,
        id: users.id,
        role: companyRoles.name,
        last_login: users.lastLogin,
        firstName: users.firstName,
        lastName: users.lastName,
        companyId: users.companyId,
        roleId: companyRoles.id,
        employmentStatus: employees.employmentStatus,
      })
      .from(users)
      .innerJoin(companyRoles, eq(users.companyRoleId, companyRoles.id))
      .leftJoin(
        employees,
        and(
          eq(employees.userId, users.id),
          eq(employees.companyId, users.companyId),
        ),
      )
      .where(eq(users.id, payload.sub));

    const found = usersArray[0];

    // Thrown, not returned: a returned error counted as a signed-in user.
    if (!found) {
      throw new UnauthorizedException('Invalid token or user does not exist');
    }
    // Leavers lose access the day after their last day, even mid-session.
    const { employmentStatus, ...user } = found;
    if (isLeaver(employmentStatus)) {
      throw new UnauthorizedException('Your access ended when you left.');
    }

    // The role is the user's own, so its company is theirs.
    const permissionKeys =
      await this.permissionsService.getPermissionKeysForUser(
        user.roleId,
        user.companyId,
        user.id,
      );

    return {
      ...user,
      permissions: permissionKeys,
    };
  }
}
