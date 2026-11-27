import { EmployeeRolePermissions } from './employee';
import { ManagerPermissions } from './manager';
import {
  LineManagerPermissions,
  withLineManagerPermissions,
} from './line-manager';

describe('line manager permissions', () => {
  it('adds the team tools to an employee with reports', () => {
    const keys = withLineManagerPermissions(EmployeeRolePermissions, true);
    for (const key of LineManagerPermissions) expect(keys).toContain(key);
    expect(keys).toEqual(expect.arrayContaining(EmployeeRolePermissions));
  });

  it('leaves an employee without reports as they are', () => {
    expect(withLineManagerPermissions(EmployeeRolePermissions, false)).toEqual(
      EmployeeRolePermissions,
    );
  });

  it('adds nothing twice', () => {
    const keys = withLineManagerPermissions(ManagerPermissions, true);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('gives line managers nothing the manager role lacks', () => {
    for (const key of LineManagerPermissions) {
      expect(ManagerPermissions).toContain(key);
    }
  });
});
