import { JwtAuthGuard } from './jwt-auth.guard';

/** The permission part of the guard, with sign-in already passed. */
async function check(permissions: string[], meta: Record<string, string[]>) {
  const guard = Object.assign(Object.create(JwtAuthGuard.prototype), {
    jwtGuard: { canActivate: () => Promise.resolve(true) },
    logger: { error: () => undefined, warn: () => undefined },
    reflector: { get: (key: string) => meta[key] },
    reject: () => {
      throw new Error('denied');
    },
  }) as JwtAuthGuard;
  const context = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user: { permissions }, headers: {} }),
      getResponse: () => ({}),
    }),
  };
  try {
    return await guard.canActivate(context as never);
  } catch (error) {
    return (error as Error).message;
  }
}

const SEND_FEEDBACK = [
  'performance.reviews.submit_self',
  'performance.reviews.submit_peer',
  'performance.reviews.submit_manager',
];
const employee = [
  'performance.reviews.submit_self',
  'performance.reviews.submit_peer',
];

describe('permission guard', () => {
  it('lets one of several "anyPermissions" through', async () => {
    expect(await check(employee, { anyPermissions: SEND_FEEDBACK })).toBe(true);
  });
  it('still needs every key in "permissions"', async () => {
    expect(await check(employee, { permissions: SEND_FEEDBACK })).toBe(
      'denied',
    );
  });
  it('refuses when none of the alternatives is held', async () => {
    expect(await check(['x'], { anyPermissions: SEND_FEEDBACK })).toBe(
      'denied',
    );
  });
  it('passes a route with no permission metadata', async () => {
    expect(await check(employee, {})).toBe(true);
  });
});
