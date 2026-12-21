import { JwtAuthGuard } from './jwt-auth.guard';

/**
 * The permission part of the guard, with sign-in already passed. `meta` is
 * what the route sets, `onController` what its controller sets.
 */
async function check(
  permissions: string[],
  meta: Record<string, string[]>,
  onController: Record<string, string[]> = {},
) {
  const guard = Object.assign(Object.create(JwtAuthGuard.prototype), {
    jwtGuard: { canActivate: () => Promise.resolve(true) },
    logger: { error: () => undefined, warn: () => undefined },
    reflector: {
      get: (key: string, target: typeof meta) => target[key],
    },
    reject: () => {
      throw new Error('denied');
    },
  }) as JwtAuthGuard;
  const context = {
    getHandler: () => meta,
    getClass: () => onController,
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
  it('applies the controller’s permissions to a route that sets none', async () => {
    const hr = { permissions: ['employees.manage'] };
    expect(await check(employee, {}, hr)).toBe('denied');
    expect(await check(['employees.manage'], {}, hr)).toBe(true);
    const some = { anyPermissions: SEND_FEEDBACK };
    expect(await check(['x'], {}, some)).toBe('denied');
    expect(await check(employee, {}, some)).toBe(true);
  });
  it('lets a route’s own permissions replace the controller’s', async () => {
    const hr = { permissions: ['performance.settings'] };
    expect(await check(employee, { anyPermissions: SEND_FEEDBACK }, hr)).toBe(
      true,
    );
    expect(
      await check(
        ['performance.settings'],
        { anyPermissions: SEND_FEEDBACK },
        hr,
      ),
    ).toBe('denied');
  });
});

/** The read-only part of the guard: a company whose subscription has lapsed. */
async function readOnlyCheck(opts: {
  method: string;
  readOnly: boolean;
  allowWhenReadOnly?: boolean;
}) {
  const guard = Object.assign(Object.create(JwtAuthGuard.prototype), {
    jwtGuard: { canActivate: () => Promise.resolve(true) },
    logger: { error: () => undefined, warn: () => undefined },
    reflector: {
      get: () => undefined,
      getAllAndOverride: () => opts.allowWhenReadOnly ?? false,
    },
    subscriptions: { isReadOnly: () => Promise.resolve(opts.readOnly) },
    reject: (
      _request: unknown,
      _message: string,
      _status: number,
      code?: string,
    ) => {
      throw new Error(code ?? 'denied');
    },
  }) as JwtAuthGuard;
  const context = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({
        method: opts.method,
        user: { permissions: [], companyId: 'company' },
        headers: {},
      }),
      getResponse: () => ({}),
    }),
  };
  try {
    return await guard.canActivate(context as never);
  } catch (error) {
    return (error as Error).message;
  }
}

describe('read-only after a lapsed subscription', () => {
  it('still allows reading', async () => {
    expect(await readOnlyCheck({ method: 'GET', readOnly: true })).toBe(true);
  });

  it('refuses changes', async () => {
    expect(await readOnlyCheck({ method: 'POST', readOnly: true })).toBe(
      'SUBSCRIPTION_READ_ONLY',
    );
  });

  it('keeps billing and signing in and out working', async () => {
    expect(
      await readOnlyCheck({
        method: 'PATCH',
        readOnly: true,
        allowWhenReadOnly: true,
      }),
    ).toBe(true);
  });

  it('leaves a paid-up company alone', async () => {
    expect(await readOnlyCheck({ method: 'POST', readOnly: false })).toBe(true);
  });
});

/** A module outside the company's plan: the route says so. */
async function planCheck(missingModule: string | null) {
  const guard = Object.assign(Object.create(JwtAuthGuard.prototype), {
    jwtGuard: { canActivate: () => Promise.resolve(true) },
    logger: { error: () => undefined, warn: () => undefined },
    reflector: {
      get: (key: string) =>
        key === 'permissions' ? ['payroll.run.read'] : undefined,
      getAllAndOverride: () => false,
    },
    subscriptions: {
      isReadOnly: () => Promise.resolve(false),
      moduleMissingFromPlan: () => Promise.resolve(missingModule),
    },
    reject: (
      _request: unknown,
      _message: string,
      _status: number,
      code?: string,
    ) => {
      throw new Error(code ?? 'denied');
    },
  }) as JwtAuthGuard;
  const context = {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({
        method: 'GET',
        user: { permissions: [], companyId: 'company' },
        headers: {},
      }),
      getResponse: () => ({}),
    }),
  };
  try {
    return await guard.canActivate(context as never);
  } catch (error) {
    return (error as Error).message;
  }
}

describe('modules outside the plan', () => {
  it('says the plan leaves the module out', async () => {
    expect(await planCheck('Payroll')).toBe('PLAN_UPGRADE_REQUIRED');
  });

  it('is a plain refusal when the role is what is missing', async () => {
    expect(await planCheck(null)).toBe('denied');
  });
});
