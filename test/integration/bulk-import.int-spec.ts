import * as bcrypt from 'bcryptjs';

import { addReferenceData, demoCsvFor } from './fixtures';
import { startApp, type Harness } from './harness';

describe('importing employees from a CSV', () => {
  let h: Harness;
  let token: string;
  let companyId: string;
  let run: string;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
  });
  afterAll(() => h?.stop());

  const upload = (text: string, as = token) => {
    const form = new FormData();
    form.append(
      'file',
      new Blob([text], { type: 'text/csv' }),
      'demo-employees.csv',
    );
    return h.api('POST', '/api/employees/bulk', { token: as, form });
  };

  it('imports every row', async () => {
    const res = await upload(demoCsvFor(run));
    expect(res.status).toBe(201);
    expect(res.data.successCount).toBe(16);
    expect(res.data.failedCount).toBe(0);
  });

  it('names emails that belong to another company, instead of failing', async () => {
    const other = await h.registerCompany('hr_manager');
    await addReferenceData(h, other.companyId);
    const otherToken = (await h.signIn(other.email, other.password)).token!;
    const res = await upload(demoCsvFor(run), otherToken);
    expect(res.status).toBe(400);
    expect(res.json.error.message).toContain(
      `Row 1: yemi.afolabi@${run}.example.com already has a Centa account with another company.`,
    );
  });

  it('opens every employee, including those with no manager', async () => {
    const people = await h.sql<{ id: string; first_name: string }>(
      'select id, first_name from employees where company_id = $1',
      [companyId],
    );
    expect(people.length).toBe(17);
    const failures: string[] = [];
    for (const person of people) {
      const res = await h.api('GET', `/api/employees/${person.id}/full`, {
        token,
      });
      if (res.status !== 200)
        failures.push(`${person.first_name}: ${res.status}`);
    }
    expect(failures).toEqual([]);
  });

  it('lets someone on probation sign in', async () => {
    const email = `ibrahim.musa@${run}.example.com`;
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      email,
    ]);
    const [row] = await h.sql<{ employment_status: string }>(
      'select employment_status from employees where email = $1',
      [email],
    );
    expect(row.employment_status).toBe('probation');
    expect((await h.signIn(email, 'Password123!')).status).toBe(200);
  });

  it('has someone report to the Managing Director when nobody has their manager’s email', async () => {
    const email = `new.hire@${run}.example.com`;
    const res = await upload(
      oneRow({ email, number: 'DEMO-101', manager: `gone@${run}.example.com` }),
    );
    expect(res.status).toBe(201);
    expect(res.data.successCount).toBe(1);
    expect(res.data.warnings).toEqual([
      expect.objectContaining({
        rowIndex: 1,
        field: 'Manager Email',
        message: expect.stringContaining('report to Yemi Afolabi'),
      }),
    ]);
    expect(await managerOf(h, email)).toBe(
      await employeeId(h, `yemi.afolabi@${run}.example.com`),
    );
  });
});

describe('importing employees into a company with no Managing Director', () => {
  let h: Harness;
  let token: string;
  let directorUserId: string;
  let run: string;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const company = await h.registerCompany('super_admin');
    directorUserId = company.userId;
    await addReferenceData(h, company.companyId);
    await h.sql(
      `delete from job_roles where company_id = $1 and title = 'Managing Director'`,
      [company.companyId],
    );
    token = (await h.signIn(company.email, company.password)).token!;
  });
  afterAll(() => h?.stop());

  const upload = (text: string) => {
    const form = new FormData();
    form.append('file', new Blob([text], { type: 'text/csv' }), 'staff.csv');
    return h.api('POST', '/api/employees/bulk', { token, form });
  };

  it('imports someone with no manager, and leaves the manager blank', async () => {
    const email = `oyebola@${run}.example.com`;
    const res = await upload(oneRow({ email, number: 'EMP-002' }));
    expect(res.status).toBe(201);
    expect(res.data.successCount).toBe(1);
    expect(res.data.warnings).toEqual([]);
    expect(await managerOf(h, email)).toBeNull();
  });

  it('has someone report to the director when nobody has their manager’s email', async () => {
    const email = `tolu@${run}.example.com`;
    const res = await upload(
      oneRow({ email, number: 'EMP-003', manager: `gone@${run}.example.com` }),
    );
    expect(res.status).toBe(201);
    expect(res.data.warnings).toEqual([
      expect.objectContaining({
        rowIndex: 1,
        message: expect.stringContaining('report to Test Director'),
      }),
    ]);
    const [director] = await h.sql<{ id: string }>(
      'select id from employees where user_id = $1',
      [directorUserId],
    );
    expect(await managerOf(h, email)).toBe(director.id);
  });
});

const HEADER =
  'Employee Number,First Name,Last Name,Email,Department,Job Role,Location,Pay Group,Employment Status,Effective Date,Gross Salary,Confirmed,Role,Manager Email,Is Head of Department';

/** A CSV of one sales executive, with the given manager or none. */
function oneRow(p: { email: string; number: string; manager?: string }) {
  return [
    HEADER,
    `${p.number},Oyebola,Sotubo,${p.email},Sales,Sales Executive,Ikeja Office,Monthly Staff,active,2026-08-01,1200000,Yes,Employee,${p.manager ?? ''},`,
  ].join('\n');
}

async function employeeId(h: Harness, email: string) {
  const [row] = await h.sql<{ id: string }>(
    'select id from employees where email = $1',
    [email],
  );
  return row.id;
}

async function managerOf(h: Harness, email: string) {
  const [row] = await h.sql<{ manager_id: string | null }>(
    'select manager_id from employees where email = $1',
    [email],
  );
  return row.manager_id;
}
