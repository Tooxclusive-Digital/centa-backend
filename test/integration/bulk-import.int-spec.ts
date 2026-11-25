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
