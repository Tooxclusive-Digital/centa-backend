import * as bcrypt from 'bcryptjs';
import { Workbook } from 'exceljs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

describe('the staff list and its export', () => {
  let h: Harness;
  let run: string;
  let token: string;
  let companyId: string;

  const names = (rows: { firstName: string }[]) => rows.map((r) => r.firstName);

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, run);
    // One leaver and one person on leave.
    await h.sql(
      `update employees set employment_status = 'terminated', employment_end_date = '2026-10-31'
       where email = $1`,
      [`musa.danjuma@${run}.example.com`],
    );
    await h.sql(
      `update employees set employment_status = 'on_leave' where email = $1`,
      [`kemi.adeyemi@${run}.example.com`],
    );
  });
  afterAll(() => h?.stop());

  it('lists everyone still employed, including probation and leave', async () => {
    const res = await h.api('GET', '/api/employees/all', { token });
    expect(res.status).toBe(200);
    const list = names(res.data);
    expect(list).toEqual(expect.arrayContaining(['Ibrahim', 'Kemi']));
    expect(list).not.toContain('Musa');
  });

  it('lists leavers separately, with their end date', async () => {
    const res = await h.api('GET', '/api/employees/all?status=former', {
      token,
    });
    expect(names(res.data)).toEqual(['Musa']);
    expect(String(res.data[0].employmentEndDate)).toContain('2026-10-31');
    const all = await h.api('GET', '/api/employees/all?status=all', { token });
    const [count] = await h.sql<{ n: number }>(
      `select count(*)::int n from employees where company_id = $1`,
      [companyId],
    );
    expect(all.data).toHaveLength(count.n);
  });

  it('exports the list as a spreadsheet, without pay', async () => {
    const file = await h.download('/api/employees/export', token);
    expect(file.status).toBe(200);
    expect(file.contentType).toContain('spreadsheetml');
    expect(file.disposition).toMatch(
      /employees-current-\d{4}-\d{2}-\d{2}\.xlsx/,
    );

    const wb = new Workbook();
    await wb.xlsx.load(file.body as unknown as ArrayBuffer);
    const sheet = wb.getWorksheet('Employees')!;
    const header = (sheet.getRow(1).values as string[]).filter(Boolean);
    expect(header.slice(0, 4)).toEqual([
      'Employee Number',
      'First Name',
      'Last Name',
      'Email',
    ]);
    expect(header.join(' ')).not.toMatch(/salary|bank|account/i);

    const current = (await h.api('GET', '/api/employees/all', { token })).data;
    expect(sheet.actualRowCount - 1).toBe(current.length);
    const firstNames: string[] = [];
    sheet.eachRow((row, i) => {
      if (i > 1) firstNames.push(String(row.getCell(2).value));
    });
    expect(firstNames).toContain('Ibrahim');
    expect(firstNames).not.toContain('Musa');

    const former = await h.download(
      '/api/employees/export?status=former',
      token,
    );
    const wb2 = new Workbook();
    await wb2.xlsx.load(former.body as unknown as ArrayBuffer);
    expect(wb2.getWorksheet('Employees')!.actualRowCount).toBe(2);
  });

  it('is only for people who can see the whole staff list', async () => {
    const email = `tunde.bakare@${run}.example.com`;
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      email,
    ]);
    const staff = await h.signIn(email, 'Password123!');
    expect(staff.status).toBe(200);
    expect(
      (await h.download('/api/employees/export', staff.token!)).status,
    ).toBe(403);
  });

  it("never includes another company's people", async () => {
    const other = await h.registerCompany('hr_manager');
    const otherToken = (await h.signIn(other.email, other.password)).token!;
    const file = await h.download(
      '/api/employees/export?status=all',
      otherToken,
    );
    const wb = new Workbook();
    await wb.xlsx.load(file.body as unknown as ArrayBuffer);
    const sheet = wb.getWorksheet('Employees')!;
    const [own] = await h.sql<{ n: number }>(
      `select count(*)::int n from employees where company_id = $1`,
      [other.companyId],
    );
    expect(sheet.actualRowCount - 1).toBe(own.n);
    sheet.eachRow((row, i) => {
      if (i > 1) expect(String(row.getCell(4).value)).not.toContain(run);
    });
  });
});
