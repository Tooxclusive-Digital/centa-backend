import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';

import { ApprovalRoutingService } from './approval-routing.service';

/*
 * The reporting line used throughout:
 *
 *   e0 CEO (u0)
 *   ├── e1 Manager (u1) ── e2 Staff (u2)
 *   ├── e3 HR (u3)            e5 No manager (u5)
 *   ├── e4 Peer (u4)
 *   └── e6 On leave (u6) ── e7 (u7)
 *
 * u1 has handed approvals to u4. u6 is on leave with no stand-in.
 * The default manager is e3. Escalation is after 5 days.
 */
const COMPANY = 'co';
const lines = [
  { id: 'e0', managerId: null, userId: 'u0' },
  { id: 'e1', managerId: 'e0', userId: 'u1' },
  { id: 'e2', managerId: 'e1', userId: 'u2' },
  { id: 'e3', managerId: 'e0', userId: 'u3' },
  { id: 'e4', managerId: 'e0', userId: 'u4' },
  { id: 'e5', managerId: null, userId: 'u5' },
  { id: 'e6', managerId: 'e0', userId: 'u6' },
  { id: 'e7', managerId: 'e6', userId: 'u7' },
];
const cached: Record<string, unknown> = {
  delegations: [{ fromUserId: 'u1', toUserId: 'u4' }],
  away: [{ userId: 'u6' }],
  timing: { remindAfterDays: 2, escalateAfterDays: 5 },
  'role-holders-v2': [
    { userId: 'u0', role: 'ceo_title' },
    { userId: 'u3', role: 'hr_manager' },
    { userId: 'u4', role: 'finance_officer' },
  ],
  'department-heads': [
    { employeeId: 'e2', headId: 'e3' },
    { employeeId: 'e3', headId: 'e3' },
  ],
};

const cache = {
  getOrSetVersioned: (_company: string, key: string[]) =>
    Promise.resolve(key[0] === 'team-scope' ? lines : cached[key[1]]),
  bumpCompanyVersion: () => Promise.resolve(),
};
const settings = {
  getDefaultManager: () => Promise.resolve({ defaultManager: 'e3' }),
  fetchSettings: () => Promise.resolve({}),
};
const scope = new TeamScopeService(
  {} as never,
  cache as never,
  settings as never,
);
const routing = new ApprovalRoutingService(
  {} as never,
  cache as never,
  scope,
  settings as never,
);

const as = (id: string, role = 'employee') =>
  ({ id, role, companyId: COMPANY, permissions: [] }) as unknown as User;
const daysAgo = (days: number) =>
  new Date(Date.now() - days * 86_400_000 - 3_600_000);
const fresh = daysAgo(0);
const old = daysAgo(6);

describe('approval routing', () => {
  describe('who a step names', () => {
    it.each([
      ['line manager', 'e2', 'manager', 'u1'],
      ['alias for line manager', 'e2', 'line_manager', 'u1'],
      ['default manager when there is none', 'e5', 'manager', 'u3'],
      ['manager of manager', 'e2', 'manager_of_manager', 'u0'],
      ['department head', 'e2', 'department_head', 'u3'],
      ['own head falls back to line manager', 'e3', 'department_head', 'u0'],
      ['named employee', 'e2', 'employee:e4', 'u4'],
      ['named user', 'e2', 'user:u4', 'u4'],
      ['named user outside the company', 'e2', 'user:ghost', null],
    ])('%s', async (_name, employee, step, expected) => {
      expect(await routing.personFor(COMPANY, employee, step)).toBe(expected);
    });
  });

  describe('who may act on a person step', () => {
    it.each([
      ['the approver', as('u1'), 'u1', fresh, 'self'],
      ['their stand-in', as('u4'), 'u1', fresh, 'delegate'],
      ['a super admin', as('u0', 'super_admin'), 'u1', fresh, 'admin'],
      ['HR, before it escalates', as('u3', 'hr_manager'), 'u1', fresh, null],
      [
        'someone above, before it escalates',
        as('u0', 'manager'),
        'u1',
        fresh,
        null,
      ],
      ['a stranger', as('u2'), 'u1', fresh, null],
      ['HR, once escalated', as('u3', 'hr_manager'), 'u1', old, 'escalation'],
      [
        'someone above, once escalated',
        as('u0', 'manager'),
        'u1',
        old,
        'escalation',
      ],
      ['someone outside the line, even escalated', as('u5'), 'u1', old, null],
      [
        'HR, when the approver is away',
        as('u3', 'hr_manager'),
        'u6',
        fresh,
        'escalation',
      ],
    ])('%s', async (_name, user, approver, since, expected) => {
      expect(await routing.canActFor(user, approver, since)).toBe(expected);
    });

    it('does not escalate just under the limit', async () => {
      expect(await routing.isEscalated(COMPANY, 'u1', daysAgo(4))).toBe(false);
    });
  });

  describe('who may act on a role step', () => {
    it('lets a role holder act, under an old alias', async () => {
      expect(
        await routing.canActForRole(
          as('u4', 'finance_officer'),
          'finance_manager',
          [],
          fresh,
        ),
      ).toBe('self');
    });
    it('lets a fallback role act', async () => {
      expect(
        await routing.canActForRole(
          as('u9', 'hr_director'),
          'finance_officer',
          ['hr_director'],
          fresh,
        ),
      ).toBe('admin');
    });
    it('refuses anyone else', async () => {
      expect(
        await routing.canActForRole(as('u2'), 'finance_officer', [], fresh),
      ).toBeNull();
    });
  });

  describe('a manager step', () => {
    it('belongs to the line manager, not anyone with the manager role', async () => {
      const step = { approver: 'manager', requesterEmployeeId: 'e2' };
      expect(
        await routing.canActOnStep(as('u9', 'manager'), step, [], fresh),
      ).toBeNull();
      expect(await routing.canActOnStep(as('u1'), step, [], fresh)).toBe(
        'self',
      );
      expect(
        await routing.canActOnStep(
          as('u9', 'hr_director'),
          step,
          ['hr_director'],
          fresh,
        ),
      ).toBe('admin');
    });
  });

  describe('whose inbox it lands in', () => {
    const step = { approver: 'manager', approverUserId: 'u1' };
    it.each([
      ['the approver', as('u1'), step, fresh, 'yours'],
      ['their stand-in', as('u4'), step, fresh, 'delegated'],
      [
        'not HR, before it escalates',
        as('u3', 'hr_manager'),
        step,
        fresh,
        null,
      ],
      ['not a super admin either', as('u0', 'super_admin'), step, fresh, null],
      ['HR, once escalated', as('u3', 'hr_manager'), step, old, 'escalated'],
      [
        'someone above, once escalated',
        as('u0', 'manager'),
        step,
        old,
        'escalated',
      ],
      ['not someone outside the line', as('u5'), step, old, null],
      [
        'HR, when nobody else can take it',
        as('u3', 'hr_manager'),
        { approver: 'manager', approverUserId: null },
        fresh,
        'escalated',
      ],
      [
        'a role holder',
        as('u4', 'finance_officer'),
        { approver: 'finance_officer', approverUserId: null },
        fresh,
        'yours',
      ],
      [
        'HR, for a role nobody holds',
        as('u3', 'hr_manager'),
        { approver: 'it_manager', approverUserId: null },
        fresh,
        'escalated',
      ],
    ])('%s', async (_name, user, s, since, expected) => {
      expect(await routing.inboxReason(user, s, since)).toBe(expected);
    });
  });
});

describe('role steps and the fallback', () => {
  it('names the HR manager for someone else’s request', async () => {
    expect(await routing.concreteApprover(COMPANY, 'e2', 'hr_manager')).toBe(
      'u3',
    );
  });

  it('never names the person asking for their own request', async () => {
    expect(
      await routing.concreteApprover(COMPANY, 'e3', 'hr_manager'),
    ).toBeNull();
  });

  it('falls back to HR first', async () => {
    expect(await routing.fallbackApprover(COMPANY, 'u2')).toEqual({
      userId: 'u3',
      role: 'hr_manager',
    });
  });

  it('falls back to nobody rather than the person asking', async () => {
    // Here nobody but u3 holds HR, admin or super admin.
    expect(await routing.fallbackApprover(COMPANY, 'u3')).toBeNull();
  });
});

/*
 * HR covers a role step nobody in the role can take today: the finance
 * officer (u4) is on leave with no stand-in, has left, or is the one asking.
 */
describe('when nobody in a role can take a step', () => {
  const routingWith = (changes: Record<string, unknown>) => {
    const data = { ...cached, ...changes };
    const fake = {
      getOrSetVersioned: (_company: string, key: string[]) =>
        Promise.resolve(key[0] === 'team-scope' ? lines : data[key[1]]),
      bumpCompanyVersion: () => Promise.resolve(),
    };
    const teamScope = new TeamScopeService(
      {} as never,
      fake as never,
      settings as never,
    );
    return new ApprovalRoutingService(
      {} as never,
      fake as never,
      teamScope,
      settings as never,
    );
  };
  const hr = as('u3', 'hr_manager');
  const financeAway = routingWith({ away: [{ userId: 'u4' }] });
  const financeLeft = routingWith({
    'role-holders-v2': [
      { userId: 'u3', role: 'hr_manager', employed: true },
      { userId: 'u4', role: 'finance_officer', employed: false },
    ],
  });
  const financeAwayWithStandIn = routingWith({
    away: [{ userId: 'u4' }],
    delegations: [{ fromUserId: 'u4', toUserId: 'u2' }],
  });

  it('lets HR act at once when the finance officer is on leave with no stand-in', async () => {
    expect(
      await financeAway.canActForRole(hr, 'finance_officer', [], fresh),
    ).toBe('escalation');
  });

  it('lets HR act at once when the finance officer has left', async () => {
    expect(
      await financeLeft.canActForRole(hr, 'finance_officer', [], fresh),
    ).toBe('escalation');
  });

  it('lets HR act on the finance officer’s own request', async () => {
    expect(
      await routing.canActForRole(hr, 'finance_officer', [], fresh, 'u4'),
    ).toBe('escalation');
  });

  it('leaves it with finance while a finance officer can take it', async () => {
    expect(await routing.canActForRole(hr, 'finance_officer', [], fresh)).toBe(
      null,
    );
    expect(
      await financeAwayWithStandIn.canActForRole(
        hr,
        'finance_officer',
        [],
        fresh,
      ),
    ).toBe(null);
  });

  it('puts it in HR’s inbox at once, and only then', async () => {
    const step = { approver: 'finance_officer', approverUserId: null };
    expect(await financeAway.inboxReason(hr, step, fresh)).toBe('escalated');
    expect(await routing.inboxReason(hr, step, fresh)).toBe(null);
  });

  it('reminds HR instead of the absent finance officer', async () => {
    const step = { approver: 'finance_officer', approverUserId: null };
    expect(await financeAway.peopleOnStep(COMPANY, step)).toEqual(['u3']);
    expect(await routing.peopleOnStep(COMPANY, step)).toEqual(['u4']);
  });

  it('says who acts for the role today', async () => {
    expect(await financeAway.coverRole(COMPANY, 'finance_officer')).toBe(
      'hr_manager',
    );
    expect(await routing.coverRole(COMPANY, 'finance_officer')).toBe(
      'finance_officer',
    );
  });

  it('prefers a finance officer who is in today', async () => {
    const twoInFinance = routingWith({
      away: [{ userId: 'u4' }],
      'role-holders-v2': [
        { userId: 'u4', role: 'finance_officer' },
        { userId: 'u5', role: 'finance_officer' },
      ],
    });
    expect(
      await twoInFinance.firstUserWithRole(COMPANY, 'finance_officer'),
    ).toBe('u5');
  });
});
