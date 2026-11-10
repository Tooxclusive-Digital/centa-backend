import { readFileSync } from 'fs';
import { join } from 'path';
import * as bcrypt from 'bcryptjs';

import { startApp, type Harness } from './harness';

const fixture = readFileSync(
  join(__dirname, '../fixtures/demo-employees.csv'),
  'utf8',
);
/** The demo CSV with emails unique to this run (emails are unique across companies). */
const csvFor = (run: string) =>
  fixture.replace(/@example\.com/g, `@${run}.example.com`);

/** What a company sets up before importing: the names the CSV refers to. */
async function addReferenceData(h: Harness, companyId: string) {
  await h.sql(
    `insert into departments (company_id, name)
     select $1, d from unnest($2::text[]) d`,
    [
      companyId,
      ['Executive', 'Operations', 'Finance', 'People', 'Sales', 'Logistics'],
    ],
  );
  await h.sql(
    `insert into job_roles (company_id, title)
     select $1, t from unnest($2::text[]) t`,
    [
      companyId,
      [
        'Managing Director',
        'Operations Manager',
        'Finance Manager',
        'HR Manager',
        'Sales Supervisor',
        'Operations Analyst',
        'Operations Supervisor',
        'Driver',
        'Warehouse Assistant',
        'Finance Associate',
        'Payroll Specialist',
        'Recruiter',
        'Sales Executive',
      ],
    ],
  );
  await h.sql(
    `insert into company_locations (company_id, name, country)
     values ($1, 'Ikeja Office', 'nigeria'), ($1, 'Apapa Warehouse', 'nigeria')`,
    [companyId],
  );
  await h.sql(
    `with s as (insert into pay_schedules (company_id, start_date) values ($1, '2026-01-01') returning id)
     insert into pay_groups (company_id, name, pay_schedule_id) select $1, 'Monthly Staff', id from s`,
    [companyId],
  );
}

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
    const res = await upload(csvFor(run));
    expect(res.status).toBe(201);
    expect(res.data.successCount).toBe(16);
    expect(res.data.failedCount).toBe(0);
  });

  it('names emails that belong to another company, instead of failing', async () => {
    const other = await h.registerCompany('hr_manager');
    await addReferenceData(h, other.companyId);
    const otherToken = (await h.signIn(other.email, other.password)).token!;
    const res = await upload(csvFor(run), otherToken);
    expect(res.status).toBe(400);
    expect(res.json.error.message).toContain(
      `yemi.afolabi@${run}.example.com (row 1)`,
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
});
