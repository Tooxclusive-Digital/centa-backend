import * as bcrypt from 'bcryptjs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/**
 * Being a line manager comes from the reporting line, not the role: someone
 * on the employee role with people under them gets the team tools, and
 * those tools only show their own line.
 */
describe('line managers on any role', () => {
  let h: Harness;
  let run: string;
  let hrToken: string;
  const ids: Record<string, string> = {};
  const yearMonth = new Date().toISOString().slice(0, 7);

  const emailOf = (name: string) => `${name}@${run}.example.com`;

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return {
      token: session.token!,
      permissions: (session.json?.permissions ?? []) as string[],
    };
  }

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    await addReferenceData(h, hr.companyId);
    hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);

    for (const name of ['tunde.bakare', 'amara.okafor', 'kemi.adeyemi']) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
    }

    // Tunde is on the employee role; from now on Amara reports to him.
    const res = await h.api(
      'PATCH',
      `/api/employees/assign-manager/${ids['amara.okafor']}`,
      { token: hrToken, body: { managerId: ids['tunde.bakare'] } },
    );
    expect(res.status).toBeLessThan(300);
  });
  afterAll(() => h?.stop());

  it('gives an employee with reports the team tools', async () => {
    const { permissions } = await signInAs('tunde.bakare');
    expect(permissions).toEqual(
      expect.arrayContaining([
        'attendance.read',
        'leave.reports',
        'employee_shifts.read',
        'performance.cycles.read',
        'performance.reviews.read_team',
      ]),
    );
  });

  it('leaves an employee without reports as they are', async () => {
    const { permissions } = await signInAs('sani.yusuf');
    expect(permissions).not.toContain('leave.reports');
    expect(permissions).not.toContain('performance.reviews.read_team');
  });

  it("stops an employee reading a colleague's attendance", async () => {
    // Every employee holds attendance.read, for their own timesheet.
    const { token } = await signInAs('sani.yusuf');
    const res = await h.api(
      'GET',
      `/api/clock-in-out/employee-attendance?employeeId=${ids['kemi.adeyemi']}&yearMonth=${yearMonth}`,
      { token },
    );
    expect(res.status).toBe(403);
  });

  it("shows a line manager their own report's attendance, and nobody else's", async () => {
    const { token } = await signInAs('tunde.bakare');
    const own = await h.api(
      'GET',
      `/api/clock-in-out/employee-attendance-month?employeeId=${ids['amara.okafor']}&yearMonth=${yearMonth}`,
      { token },
    );
    expect(own.status).toBe(200);

    const outsider = await h.api(
      'GET',
      `/api/clock-in-out/employee-attendance-month?employeeId=${ids['kemi.adeyemi']}&yearMonth=${yearMonth}`,
      { token },
    );
    expect(outsider.status).toBe(403);
  });

  it('keeps company-wide attendance figures for HR', async () => {
    const { token } = await signInAs('tunde.bakare');
    const path = `/api/clock-in-out/attendance/monthly-stats?yearMonth=${yearMonth}`;
    expect((await h.api('GET', path, { token })).status).toBe(403);
    expect((await h.api('GET', path, { token: hrToken })).status).toBe(200);
  });

  it("gives a line manager their own line's leave totals", async () => {
    const { token } = await signInAs('tunde.bakare');
    const res = await h.api(
      'GET',
      '/api/leave-reports/utilization-report?groupBy=year',
      { token },
    );
    expect(res.status).toBe(200);
  });
});
