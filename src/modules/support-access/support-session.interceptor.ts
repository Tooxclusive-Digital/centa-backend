import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

import { SupportAccessService } from './support-access.service';

const READS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Every change made in a support session is recorded, in the company's
 * audit log and the platform's, naming the operator. Reads aren't: that
 * would bury the changes.
 */
@Injectable()
export class SupportSessionAuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(SupportSessionAuditInterceptor.name);

  constructor(private readonly supportAccess: SupportAccessService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const user = request?.user;
    const method = String(request?.method ?? '').toUpperCase();
    if (!user?.impersonatedBy || READS.has(method)) return next.handle();

    const path = String(request.url ?? '').split('?')[0];
    return next.handle().pipe(
      tap({
        next: () => {
          this.supportAccess
            .recordSessionChange({
              userId: user.id,
              adminId: user.impersonatedBy,
              grantId: user.supportGrantId,
              method,
              path,
              ip: request.ip,
            })
            .catch((error) =>
              this.logger.error('Could not record a support change', error),
            );
        },
      }),
    );
  }
}
