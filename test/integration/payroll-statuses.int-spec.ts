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
    // Runs go to Finance to approve, and the company has nobody in finance.
    for (const [key, value] of [
      ['payroll.multi_level_approval', true],
      ['payroll.approver_chain', ['finance_officer']],
    ] as const) {
      await h.sql(
        `insert into company_settings (company_id, key, value) values ($1, $2, $3::jsonb)
         on conflict (company_id, key) do update set value = excluded.value`,
        [companyId, key, JSON.stringify(value)],
      );
    }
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

  it('lets HR approve a run when nobody in finance can', async () => {
    const [row] = await h.sql<{ payroll_run_id: string }>(
      'select payroll_run_id from payroll where company_id = $1 limit 1',
      [companyId],
    );
    const runId = row.payroll_run_id;
    const sent = await h.api(
      'PATCH',
      `/api/payroll/${runId}/send-for-approval`,
      {
        token,
      },
    );
    if (sent.status >= 300) throw new Error(JSON.stringify(sent.json));

    const status = await h.api('GET', `/api/payroll/approval-status/${runId}`, {
      token,
    });
    expect(status.json.data.canApprove).toBe(true);
    expect(status.json.data.coveringFor).toBe('Finance');

    const approved = await h.api('PATCH', `/api/payroll/${runId}/approve`, {
      token,
      body: { remarks: 'Covering for finance' },
    });
    expect(approved.status).toBeLessThan(300);
  });
});
