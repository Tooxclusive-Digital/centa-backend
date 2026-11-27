import {
  moduleMissingFromPlan,
  moduleOfPermission,
  permissionsAllowedByPlan,
} from './plan-modules';

describe('plan modules', () => {
  const role = [
    'employees.read_all',
    'leave.request.create',
    'payroll.run.read',
    'tax.read',
    'salary_advance.request',
    'performance.goals.read',
    'billing.read',
  ];

  it('keeps the core in every plan', () => {
    expect(moduleOfPermission('employees.read_all')).toBeNull();
    expect(moduleOfPermission('company_tax.read')).toBeNull();
    expect(moduleOfPermission('billing.read')).toBeNull();
  });

  it('puts tax and salary advances with payroll', () => {
    expect(moduleOfPermission('tax.read')).toBe('payroll');
    expect(moduleOfPermission('salary_advance.request')).toBe('payroll');
  });

  it('takes away the modules a plan leaves out', () => {
    expect(permissionsAllowedByPlan(role, [])).toEqual([
      'employees.read_all',
      'leave.request.create',
      'billing.read',
    ]);
    expect(permissionsAllowedByPlan(role, ['payroll'])).toEqual([
      'employees.read_all',
      'leave.request.create',
      'payroll.run.read',
      'tax.read',
      'salary_advance.request',
      'billing.read',
    ]);
  });

  it('names the module a refused permission needs', () => {
    expect(moduleMissingFromPlan(['payroll.run.read'], [])).toBe('payroll');
    expect(moduleMissingFromPlan(['payroll.run.read'], ['payroll'])).toBeNull();
    expect(moduleMissingFromPlan(['employees.manage'], [])).toBeNull();
  });
});
