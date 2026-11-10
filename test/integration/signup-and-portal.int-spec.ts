import { startApp, type Harness } from './harness';

/** The calls the portal home makes for the signed-in person. */
async function portalHome(h: Harness, token: string, employeeId: string) {
  const calls = [
    `/api/clock-in-out/status/${employeeId}`,
    `/api/company/employee-summary/${employeeId}`,
    `/api/org-chart/my-team-context/${employeeId}`,
    '/api/employees/employee-active',
  ];
  const results = await Promise.all(
    calls.map((path) => h.api('GET', path, { token })),
  );
  return Object.fromEntries(
    calls.map((path, i) => [
      path.split('/').slice(0, 4).join('/'),
      results[i].status,
    ]),
  );
}

describe('signing up and opening the portal', () => {
  let h: Harness;
  beforeAll(async () => {
    h = await startApp();
  });
  afterAll(() => h?.stop());

  it.each(['hr_manager', 'super_admin'] as const)(
    'a company registered by its %s works from the first sign-in',
    async (role) => {
      const { email, password, userId } = await h.registerCompany(role);

      const [employee] = await h.sql<{ id: string }>(
        'select id from employees where user_id = $1',
        [userId],
      );
      expect(employee).toBeDefined();

      const session = await h.signIn(email, password);
      expect(session.status).toBe(200);
      // The session's employee ID is the employee record, never the login.
      expect(session.user?.employeeId).toBe(employee.id);

      expect(await portalHome(h, session.token!, employee.id)).toEqual({
        '/api/clock-in-out/status': 200,
        '/api/company/employee-summary': 200,
        '/api/org-chart/my-team-context': 200,
        '/api/employees/employee-active': 200,
      });
    },
  );

  it('answers an unknown employee ID with 404, not a crash', async () => {
    const { email, password } = await h.registerCompany('hr_manager');
    const { token } = await h.signIn(email, password);
    const res = await h.api(
      'GET',
      '/api/company/employee-summary/00000000-0000-4000-8000-000000000000',
      { token },
    );
    expect(res.status).toBe(404);
  });
});
