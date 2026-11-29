import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { lastValueFrom, of, throwError } from 'rxjs';
import { AuditInterceptor } from './audit.interceptor';
import { AuditService } from './audit.service';

describe('AuditInterceptor', () => {
  const logAction = jest.fn();
  const interceptor = new AuditInterceptor(
    { logAction } as unknown as AuditService,
    {
      get: () => ({ action: 'update', entity: 'employee' }),
    } as unknown as Reflector,
  );

  // A request as useClientIp leaves it: ip is the visitor, while the
  // forwarding header still lists every hop.
  const request = {
    ip: '198.51.100.23',
    user: { id: 'user-1' },
    headers: { 'x-forwarded-for': '198.51.100.23, 192.0.2.10' },
    socket: { remoteAddress: '100.64.0.5' },
  };
  const context = {
    getHandler: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;

  beforeEach(() => logAction.mockClear());

  it("records the visitor's address when the action succeeds", async () => {
    await lastValueFrom(
      interceptor.intercept(context, { handle: () => of('ok') }),
    );
    expect(logAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'update',
        ipAddress: '198.51.100.23',
      }),
    );
  });

  it('records the same single address when the action fails', async () => {
    await expect(
      lastValueFrom(
        interceptor.intercept(context, {
          handle: () => throwError(() => new Error('nope')),
        }),
      ),
    ).rejects.toThrow('nope');
    expect(logAction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'update_FAILED',
        ipAddress: '198.51.100.23',
      }),
    );
  });
});
