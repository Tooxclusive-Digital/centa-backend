import { planApprovalChain } from './approval-chain';

const people: Record<string, string | null> = {
  hr_manager: 'u-hr',
  manager: 'u-lead',
  super_admin: 'u-ceo',
};
const resolve = (map: Record<string, string | null>) => (step: string) =>
  Promise.resolve(map[step] ?? null);
const hrFallback = () =>
  Promise.resolve({ userId: 'u-hr2', role: 'hr_manager' });

describe('who approves, step by step', () => {
  it('follows the steps in order', async () => {
    const chain = await planApprovalChain(
      ['hr_manager', 'manager'],
      resolve(people),
      'u-staff',
      hrFallback,
    );
    expect(chain.map((l) => [l.level, l.approverRole, l.approverId])).toEqual([
      [0, 'hr_manager', 'u-hr'],
      [1, 'manager', 'u-lead'],
    ]);
  });

  it('skips a step that lands on the person asking, instead of going to the CEO', async () => {
    const chain = await planApprovalChain(
      ['hr_manager', 'manager'],
      resolve(people),
      'u-hr',
      hrFallback,
    );
    expect(chain.map((l) => l.approverId)).toEqual(['u-lead']);
  });

  it('skips a step that finds nobody', async () => {
    const chain = await planApprovalChain(
      ['manager', 'hr_manager'],
      resolve({ ...people, manager: null }),
      'u-staff',
      hrFallback,
    );
    expect(chain.map((l) => l.approverId)).toEqual(['u-hr']);
  });

  it('asks the same person once when two steps land on them', async () => {
    const chain = await planApprovalChain(
      ['manager', 'hr_manager'],
      resolve({ ...people, manager: 'u-hr' }),
      'u-staff',
      hrFallback,
    );
    expect(chain.map((l) => l.approverId)).toEqual(['u-hr']);
  });

  it('gives a finance step to HR when nobody in finance can take it', async () => {
    const chain = await planApprovalChain(
      ['manager', 'finance_officer'],
      resolve({ ...people, finance_officer: null }),
      'u-staff',
      hrFallback,
    );
    expect(chain.map((l) => [l.approverRole, l.approverId])).toEqual([
      ['manager', 'u-lead'],
      ['hr_manager', 'u-hr2'],
    ]);
  });

  it('gives a finance step to HR when the finance officer is the one asking', async () => {
    const chain = await planApprovalChain(
      ['finance_officer'],
      resolve({ ...people, finance_officer: 'u-fin' }),
      'u-fin',
      hrFallback,
    );
    expect(chain.map((l) => [l.approverRole, l.approverId])).toEqual([
      ['hr_manager', 'u-hr2'],
    ]);
  });

  it('goes to HR when no step finds anyone', async () => {
    const chain = await planApprovalChain(
      ['manager'],
      resolve({ manager: null }),
      'u-staff',
      hrFallback,
    );
    expect(chain).toEqual([
      {
        level: 0,
        approverRole: 'hr_manager',
        approverId: 'u-hr2',
        status: 'pending',
        actionedAt: null,
      },
    ]);
  });
});
