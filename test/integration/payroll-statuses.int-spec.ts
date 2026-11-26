import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

describe('who a payroll run pays', () => {
  let h: Harness;
  let run: string;
  let token: string;
  let companyId: string;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, run);
    // The HR manager who signed up has no salary yet; payroll needs one each.
    await h.sql(
      `insert into employee_compensations (employee_id, effective_date, gross_salary)
       select e.id, '2026-01-01', 3000000 from employees e
       where e.company_id = $1
         and not exists (select 1 from employee_compensations c where c.employee_id = e.id)`,
      [companyId],
    );
    await h.sql(
      `update employees set employment_status = 'on_leave' where email = $1`,
      [`kemi.adeyemi@${run}.example.com`],
    );
    await h.sql(
      `update employees set employment_status = 'resigned', employment_end_date = '2026-09-30'
       where email = $1`,
      [`musa.danjuma@${run}.example.com`],
    );
  });
  afterAll(() => h?.stop());

  it('pays everyone still employed, including probation and leave, and not leavers', async () => {
    const res = await h.api(
      'POST',
      '/api/payroll/calculate-payroll-for-company/2026-11-30',
      {
        token,
      },
    );
    if (res.status >= 300) throw new Error(JSON.stringify(res.json));

    const paid = await h.sql<{ first_name: string }>(
      `select distinct e.first_name from payroll p join employees e on e.id = p.employee_id
       where p.company_id = $1`,
      [companyId],
    );
    const names = paid.map((r) => r.first_name);
    expect(names).toEqual(expect.arrayContaining(['Ibrahim', 'Kemi']));
    expect(names).not.toContain('Musa');
  });
});
