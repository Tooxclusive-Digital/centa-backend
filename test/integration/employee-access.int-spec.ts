import { addReferenceData, demoCsvFor } from './fixtures';
import { startApp, type Harness } from './harness';

/**
 * Writing to an employee by ID only reaches the caller's own company, and a
 * bulk upload never hands back the tokens that set new people's passwords.
 */
describe('employees stay inside their own company', () => {
  let h: Harness;
  let tokenA: string;
  let companyA: string;
  let companyB: string;
  let runA: string;
  let uploadA: Awaited<ReturnType<Harness['api']>>;

  type Row = {
    id: string;
    user_id: string;
    manager_id: string | null;
    employee_number: string;
    department_id: string;
    location_id: string;
    pay_group_id: string;
    job_role_id: string;
    employment_status: string;
    employment_start_date: string;
    company_role_id: string;
  };

  const someone = async (companyId: string, offset = 0) => {
    const [row] = await h.sql<Row>(
      `select e.id, e.user_id, e.manager_id, e.employee_number, e.department_id,
              e.company_location as location_id, e.pay_group_id, e.job_role_id, e.employment_status,
              e.employment_start_date::text, u.company_role_id
         from employees e join users u on u.id = e.user_id
        where e.company_id = $1 and e.manager_id is not null
        order by e.employee_number offset $2 limit 1`,
      [companyId, offset],
    );
    return row;
  };

  /** A valid edit for this person, as the profile form sends it. */
  const editOf = (row: Row, changes: Record<string, unknown> = {}) => ({
    employeeNumber: row.employee_number,
    departmentId: row.department_id,
    locationId: row.location_id,
    payGroupId: row.pay_group_id,
    jobRoleId: row.job_role_id,
    companyRoleId: row.company_role_id,
    employmentStatus: row.employment_status,
    employmentStartDate: row.employment_start_date,
    confirmed: true,
    ...changes,
  });

  const upload = (token: string, run: string) => {
    const form = new FormData();
    form.append(
      'file',
      new Blob([demoCsvFor(run)], { type: 'text/csv' }),
      'demo-employees.csv',
    );
    return h.api('POST', '/api/employees/bulk', { token, form });
  };

  beforeAll(async () => {
    h = await startApp();
    const a = await h.registerCompany('hr_manager');
    const b = await h.registerCompany('hr_manager');
    companyA = a.companyId;
    companyB = b.companyId;
    await addReferenceData(h, companyA);
    await addReferenceData(h, companyB);
    tokenA = (await h.signIn(a.email, a.password)).token!;
    const tokenB = (await h.signIn(b.email, b.password)).token!;
    runA = h.unique();
    uploadA = await upload(tokenA, runA);
    expect(uploadA.status).toBe(201);
    expect((await upload(tokenB, h.unique())).status).toBe(201);
  });
  afterAll(() => h?.stop());

  it('never returns invite tokens from a bulk upload, and still emails them', async () => {
    expect(uploadA.data.successCount).toBe(16);
    expect(uploadA.data).not.toHaveProperty('inviteTokens');
    expect(uploadA.data).not.toHaveProperty('created');

    const tokens = await h.sql<{ token: string; email: string }>(
      `select t.token, u.email from "PasswordResetToken" t
         join users u on u.id = t.user_id
        where u.company_id = $1 and u.email like $2`,
      [companyA, `%@${runA}.example.com`],
    );
    expect(tokens.length).toBe(16);
    const body = JSON.stringify(uploadA.json);
    for (const { token } of tokens) expect(body).not.toContain(token);

    // The person's own invite carries their link.
    const [first] = tokens;
    const sent = await h.emailsTo(first.email);
    expect(sent.length).toBeGreaterThan(0);
    expect(JSON.stringify(sent[0])).toContain(first.token);
  });

  it("can't edit another company's employee", async () => {
    const theirs = await someone(companyB);
    const res = await h.api('PATCH', `/api/employees/${theirs.id}`, {
      token: tokenA,
      body: editOf(theirs, { employmentStatus: 'terminated' }),
    });
    expect(res.status).toBe(404);
    const [after] = await h.sql<{ employment_status: string }>(
      'select employment_status from employees where id = $1',
      [theirs.id],
    );
    expect(after.employment_status).toBe(theirs.employment_status);
  });

  it("won't give anyone another company's permission role", async () => {
    const ours = await someone(companyA);
    const [theirRole] = await h.sql<{ id: string }>(
      `select id from company_roles where company_id = $1 and name = 'super_admin'`,
      [companyB],
    );
    const res = await h.api('PATCH', `/api/employees/${ours.id}`, {
      token: tokenA,
      body: editOf(ours, { companyRoleId: theirRole.id }),
    });
    expect(res.status).toBe(400);
    const [user] = await h.sql<{ company_role_id: string }>(
      'select company_role_id from users where id = $1',
      [ours.user_id],
    );
    expect(user.company_role_id).toBe(ours.company_role_id);

    // Their own company's roles still work.
    const ok = await h.api('PATCH', `/api/employees/${ours.id}`, {
      token: tokenA,
      body: editOf(ours, { confirmed: false }),
    });
    expect(ok.status).toBe(200);
  });

  it("can't remove another company's employee's manager", async () => {
    const theirs = await someone(companyB);
    const res = await h.api(
      'PATCH',
      `/api/employees/remove-manager/${theirs.id}`,
      { token: tokenA },
    );
    expect(res.status).toBe(404);
    const [after] = await h.sql<{ manager_id: string | null }>(
      'select manager_id from employees where id = $1',
      [theirs.id],
    );
    expect(after.manager_id).toBe(theirs.manager_id);

    const ours = await someone(companyA, 1);
    const ok = await h.api(
      'PATCH',
      `/api/employees/remove-manager/${ours.id}`,
      {
        token: tokenA,
      },
    );
    expect(ok.status).toBe(200);
  });

  it("can't add bank or pay details to another company's employee", async () => {
    const theirs = await someone(companyB);
    const count = async () =>
      (
        await h.sql<{ n: number }>(
          'select count(*)::int as n from employee_financials where employee_id = $1',
          [theirs.id],
        )
      )[0].n;
    const before = await count();
    const res = await h.api('POST', `/api/employees/multi/${theirs.id}`, {
      token: tokenA,
      body: {
        firstName: 'Not',
        lastName: 'Theirs',
        email: `not-theirs-${h.unique()}@example.test`,
        employeeNumber: 'X-1',
        departmentId: theirs.department_id,
        locationId: theirs.location_id,
        payGroupId: theirs.pay_group_id,
        jobRoleId: theirs.job_role_id,
        employmentStatus: 'active',
        employmentStartDate: '2026-01-01',
        confirmed: true,
        dateOfBirth: '1990-01-01',
        phone: '08000000000',
        gender: 'female',
        maritalStatus: 'single',
        address: '1 Road',
        state: 'Lagos',
        country: 'Nigeria',
        emergencyName: 'Someone',
        emergencyPhone: '08000000001',
        grossSalary: 100000,
        currency: 'NGN',
        payFrequency: 'Monthly',
        applyNHf: false,
        bankName: 'Attacker Bank',
        bankAccountNumber: '0000000000',
        bankAccountName: 'Attacker',
      },
    });
    expect(res.status).toBe(404);
    expect(await count()).toBe(before);
  });

  it("can't delete another company's employee", async () => {
    const theirs = await someone(companyB);
    const res = await h.api('DELETE', `/api/employees/${theirs.id}`, {
      token: tokenA,
    });
    expect(res.status).toBe(404);
    const still = await h.sql('select id from employees where id = $1', [
      theirs.id,
    ]);
    expect(still).toHaveLength(1);
  });
});
