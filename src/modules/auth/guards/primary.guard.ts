import {
  CanActivate,
  ExecutionContext,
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
import { isLeaver } from 'src/modules/core/employees/employment-status';
import { PermissionsService } from '../permissions/permissions.service';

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

      const user = await this.validate(payload);

      request['user'] = user;
    } catch {
      throw new UnauthorizedException();
    }

    return true;
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const headers = request.headers || request.raw?.headers || {};
    const authHeader = headers.authorization || headers.Authorization;

    if (!authHeader) return undefined;

    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : undefined;
  }

  private async validate(payload: { sub: number; email: string }) {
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
      .where(eq(users.email, payload.email)); // Filtering by email as provided in payload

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
