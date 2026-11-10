import {
  canonicalApprover,
  isPersonStep,
  normalizeSteps,
  stepsFor,
} from './approval-steps';

describe('approval steps', () => {
  it('reads older chains of plain role names, with their aliases', () => {
    expect(
      normalizeSteps(['line_manager', 'finance_manager', 'hr', 'ceo']).map(
        (s) => s.approver,
      ),
    ).toEqual(['manager', 'finance_officer', 'hr_manager', 'super_admin']);
  });

  it('reads chains saved as JSON text', () => {
    expect(normalizeSteps('["manager"]')).toEqual([{ approver: 'manager' }]);
  });

  it('applies later steps only above their size, and always the first', () => {
    const chain = [
      'manager',
      { approver: 'finance_officer', over: 100000 },
      { approver: 'super_admin', over: 500000 },
    ];
    const approvers = (size: number) =>
      stepsFor(chain, size).map((s) => s.approver);
    expect(approvers(50000)).toEqual(['manager']);
    expect(approvers(100000)).toEqual(['manager']);
    expect(approvers(200000)).toEqual(['manager', 'finance_officer']);
    expect(
      stepsFor([{ approver: 'hr_manager', over: 10 }], 1).map(
        (s) => s.approver,
      ),
    ).toEqual(['hr_manager']);
  });

  it('tells a person step from a role step', () => {
    expect(
      ['manager', 'department_head', 'user:x', 'employee:x', 'hr_manager'].map(
        isPersonStep,
      ),
    ).toEqual([true, true, true, true, false]);
    expect(canonicalApprover('skip_manager')).toBe('manager_of_manager');
  });
});
