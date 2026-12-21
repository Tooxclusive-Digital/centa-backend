import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  HttpException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CustomHttpExceptionResponse } from 'src/common/interceptor/http-exception-response.interface';
import { PrimaryGuard } from './primary.guard';
import { AuthenticatedRequest } from '../types/custom-request.interface'; // Import the custom type
import * as fs from 'fs';
import { SubscriptionsService } from 'src/modules/billing/subscriptions.service';
import { ALLOW_WHEN_READ_ONLY } from 'src/modules/billing/allow-when-read-only.decorator';

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const DENIED_MESSAGE = `You don't have permission to perform this action.`;
export const notOnPlanMessage = (module: string) =>
  `${module} isn’t part of your company’s CentaHR plan. An admin can change the plan from Billing and plan.`;
export const READ_ONLY_MESSAGE =
  'Your company’s CentaHR subscription has lapsed, so the account is read-only. An admin can renew it from Billing and plan.';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly jwtGuard: PrimaryGuard,
    private readonly subscriptions: SubscriptionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request: AuthenticatedRequest = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>();

    try {
      const isAuthenticated = await this.jwtGuard.canActivate(context);
      if (!isAuthenticated) return false;
    } catch (error) {
      this.logger.error(error.message);
      // An ended support session: 403, so the client doesn't refresh and retry.
      if (error instanceof ForbiddenException) {
        this.reject(request, error.message, 403, 'SUPPORT_SESSION_ENDED');
      }
      this.handleUnauthorized(request, error.message);
    }

    const user = request.user;
    if (!user) {
      this.handleUnauthorized(request, 'User does not exist');
    }

    // A controller's permissions cover all its routes, except a route that
    // sets its own: those replace the controller's.
    const onRoute = this.permissionsSetOn(context.getHandler());
    const { all: requiredPermissions, any: anyOf } = onRoute.set
      ? onRoute
      : this.permissionsSetOn(context.getClass());

    if (requiredPermissions.length > 0) {
      const hasPermission = requiredPermissions.every((perm) =>
        user?.permissions.includes(perm),
      );

      if (!hasPermission) {
        await this.rejectIfNotOnPlan(request, requiredPermissions);
        // 403, not 401: a new token wouldn't help, so clients mustn't refresh.
        this.reject(request, DENIED_MESSAGE, 403);
      }
    }

    // 'permissions' needs every key; 'anyPermissions' needs just one.
    if (
      anyOf.length > 0 &&
      !anyOf.some((perm) => user?.permissions.includes(perm))
    ) {
      await this.rejectIfNotOnPlan(request, anyOf);
      this.reject(request, DENIED_MESSAGE, 403);
    }

    // A lapsed subscription leaves the account read-only: reading still
    // works, changes don't, except signing in and out and billing.
    if (
      user?.companyId &&
      !READ_METHODS.has(String(request.method).toUpperCase()) &&
      !this.reflector.getAllAndOverride<boolean>(ALLOW_WHEN_READ_ONLY, [
        context.getHandler(),
        context.getClass(),
      ]) &&
      (await this.subscriptions.isReadOnly(user.companyId))
    ) {
      this.reject(request, READ_ONLY_MESSAGE, 403, 'SUBSCRIPTION_READ_ONLY');
    }

    return true;
  }

  /** The permissions a route or a controller asks for, if it sets any. */
  private permissionsSetOn(target: Parameters<Reflector['get']>[1]) {
    const all = this.reflector.get<string[]>('permissions', target);
    const any = this.reflector.get<string[]>('anyPermissions', target);
    return { set: Boolean(all || any), all: all ?? [], any: any ?? [] };
  }

  /**
   * When the plan leaves out the module a route belongs to, says so, rather
   * than calling it a missing permission.
   */
  private async rejectIfNotOnPlan(
    request: AuthenticatedRequest,
    keys: string[],
  ) {
    const companyId = request.user?.companyId;
    if (!companyId || !this.subscriptions) return;
    const missing = await this.subscriptions.moduleMissingFromPlan(
      companyId,
      keys.filter((key) => !request.user?.permissions.includes(key)),
    );
    if (missing) {
      this.reject(
        request,
        notOnPlanMessage(missing),
        403,
        'PLAN_UPGRADE_REQUIRED',
      );
    }
  }

  private handleUnauthorized(request: AuthenticatedRequest, error: any): void {
    this.reject(request, error, 401);
  }

  private reject(
    request: AuthenticatedRequest,
    error: any,
    statusCode: 401 | 403,
    code?: string,
  ): void {
    const errorResponse: CustomHttpExceptionResponse = {
      status: 'error',
      error: code ? { message: error, code } : { message: error },
    };

    const errorLog = this.logError(errorResponse, request);
    this.writeErrorLogToFile(errorLog);
    throw new HttpException(errorResponse, statusCode);
  }

  private logError(
    errorResponse: CustomHttpExceptionResponse,
    request: AuthenticatedRequest,
  ): string {
    return `URL: '${request.url}'\nMethod: ${request.method}\nTimestamp: '${new Date().toISOString()}'\nError Message: ${errorResponse.error.message}\n\n`;
  }

  private writeErrorLogToFile(errorLog: string): void {
    fs.appendFile('error.log', errorLog, (err) => {
      if (err) console.error('Failed to write error log:', err);
    });
  }
}
