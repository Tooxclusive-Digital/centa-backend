import * as bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';

import { CacheService } from 'src/common/cache/cache.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { BellService } from 'src/modules/notification/services/bell.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';
import { PayslipService } from 'src/modules/payroll/payslip/payslip.service';
import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * The bell shows your own notices and the ones for your job. Applicants,
 * interviews and offers stay with the company they applied to.
 */
describe('who sees what', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const MANAGER = 'ngozi.eze';
  let report: string;

  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const signInAs = async (name: string, role: string) => {
    await h.sql(
      `update users set password = $1, company_role_id =
         (select id from company_roles where company_id = $2 and name = $3)
       where email = $4`,
      [await bcrypt.hash('Password123!', 6), companyId, role, emailOf(name)],
    );
    return (await h.signIn(emailOf(name), 'Password123!')).token!;
  };

  /** A notice: to one person, or to the company when nobody is named. */
  const notice = async (type: string, to?: string, company = companyId) =>
    (
      await h.sql<{ id: string }>(
        `insert into notification (company_id, employee_id, message, type, url)
         values ($1, $2, $3, $4, '/') returning id`,
        [company, to ? ids[to] : null, `${type} for ${to ?? 'us'}`, type],
      )
    )[0].id;
  const clearAll = () =>
    h.sql("update notification set read = 'true' where company_id = $1", [
      companyId,
    ]);
  const bell = async (who: string) => {
    const res = await h.api('GET', '/api/my-notifications', {
      token: tokens[who],
    });
    return res.status === 200
      ? (res.data as { type: string }[]).map((row) => row.type).sort()
      : res.status;
  };
  const get = async (who: string, path: string) =>
    (await h.api('GET', `/api/${path}`, { token: tokens[who] })).status;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const a = await h.registerCompany('super_admin');
    const b = await h.registerCompany('hr_manager');
    companyId = a.companyId;
    // Signed up, and never added as staff.
    tokens.owner = (await h.signIn(a.email, a.password)).token!;
    tokens.otherHr = (await h.signIn(b.email, b.password)).token!;
    await addReferenceData(h, companyId);
    await importDemoEmployees(h, tokens.owner, run);
    const people = await h.sql<{
      id: string;
      email: string;
      manager_id: string | null;
    }>(
      'select id, email, manager_id from employees where company_id = $1 order by email',
      [companyId],
    );
    for (const row of people) ids[row.email.split('@')[0]] = row.id;
    const team = people.filter((row) => row.manager_id === ids[MANAGER]);
    report = team[0].email.split('@')[0];
    const spare = people
      .filter((row) => ![ids[MANAGER], team[0].id].includes(row.id))
      .map((row) => row.email.split('@')[0]);
    tokens.employee = await signInAs(report, 'employee');
    tokens.manager = await signInAs(MANAGER, 'manager');
    tokens.hr = await signInAs(spare[0], 'hr_manager');
    tokens.admin = await signInAs(spare[1], 'admin');
    tokens.payroll = await signInAs(spare[2], 'payroll_specialist');
    tokens.recruiter = await signInAs(spare[3], 'recruiter');
    ids.payroll = ids[spare[2]];
  });
  beforeEach(() => clearAll());
  afterAll(() => h?.stop());

  it('shows the company’s notices only to whoever handles them', async () => {
    for (const type of ['expense', 'asset', 'loan', 'tax']) await notice(type);
    const all = ['asset', 'expense', 'loan', 'tax'];
    expect(await bell('owner')).toEqual(all);
    expect(await bell('admin')).toEqual(all);
    expect(await bell('hr')).toEqual(all);
    // A line manager sees their team's, and those are sent to them by name.
    expect(await bell('manager')).toEqual([]);
    expect(await bell('otherHr')).toEqual([]);
    for (const who of ['employee', 'payroll', 'recruiter']) {
      expect([who, await bell(who)]).toEqual([who, 403]);
    }
  });

  it('keeps reported messages, and anything new, with HR', async () => {
    await notice('chat_report');
    await notice('something_new');
    for (const who of ['owner', 'admin', 'hr']) {
      expect(await bell(who)).toEqual(['chat_report', 'something_new']);
    }
    expect(await bell('manager')).toEqual([]);
  });

  it('shows someone’s own notices to them alone', async () => {
    await notice('leave', report);
    await notice('learning', MANAGER);
    expect(await bell('manager')).toEqual(['learning']);
    for (const who of ['owner', 'admin', 'hr', 'otherHr']) {
      expect([who, await bell(who)]).toEqual([who, []]);
    }
  });

  it('follows the job when someone with the dashboard handles payroll', async () => {
    await h.sql(
      `insert into company_role_permissions (company_role_id, permission_id)
       select r.id, p.id from company_roles r, permissions p
       where r.company_id = $1 and r.name = 'payroll_specialist'
         and p.key = 'dashboard.login' on conflict do nothing`,
      [companyId],
    );
    await h.get(CacheService).bumpCompanyVersion(companyId);
    const email = Object.keys(ids).find(
      (name) => name !== 'payroll' && ids[name] === ids.payroll,
    )!;
    tokens.payrollDesk = (
      await h.signIn(emailOf(email), 'Password123!')
    ).token!;
    for (const type of ['expense', 'asset', 'loan', 'tax', 'chat_report']) {
      await notice(type);
    }
    expect(await bell('payrollDesk')).toEqual(['expense', 'loan', 'tax']);
  });

  it('lets someone clear only what they can see', async () => {
    const theirs = await notice('leave', report);
    const shared = await notice('expense');
    const left = async () =>
      (
        await h.sql<{ id: string }>(
          "select id from notification where company_id = $1 and read = 'false'",
          [companyId],
        )
      ).map((row) => row.id);
    const clear = (who: string, id: string) =>
      h.api('PUT', `/api/mark-as-read/${id}`, { token: tokens[who] });

    for (const who of ['manager', 'hr', 'otherHr']) await clear(who, theirs);
    for (const who of ['employee', 'manager', 'otherHr']) {
      await clear(who, shared);
    }
    expect((await left()).sort()).toEqual([theirs, shared].sort());
    await clear('employee', theirs);
    await clear('hr', shared);
    expect(await left()).toEqual([]);
  });

  it('tells the line manager about their team, and only nudges the live bell', async () => {
    // Pusher is stubbed in the app, so these are the real ones.
    const database = (h.get as (token: unknown) => db)(DRIZZLE);
    const pusher = new PusherService(
      { get: () => 'test' } as unknown as ConfigService,
      database,
    );
    const sent = jest
      .spyOn(
        (pusher as unknown as { pusher: { trigger: () => Promise<unknown> } })
          .pusher,
        'trigger',
      )
      .mockResolvedValue({});
    const real = new BellService(database, pusher, h.get(TeamScopeService));
    const message = 'Reimbursement request by Ada Obi for a taxi.';
    const ask = (name: string) =>
      real.requestMade({
        companyId,
        employeeId: ids[name],
        message,
        type: 'expense',
      });
    const told = () =>
      h.sql<{ employee_id: string | null; message: string }>(
        `select employee_id, message from notification
         where company_id = $1 and read = 'false' order by created_at`,
        [companyId],
      );

    await ask(report);
    expect(await told()).toEqual([
      { employee_id: null, message },
      { employee_id: ids[MANAGER], message },
    ]);
    expect(await bell('manager')).toEqual(['approval']);
    expect(await bell('hr')).toEqual(['expense']);

    expect(sent.mock.calls).toEqual([
      [`company-${companyId}`, 'notifications-changed', {}],
      [`employee-${ids[MANAGER]}`, 'notifications-changed', {}],
    ]);

    // A notice is saved even when the live service is down.
    sent.mockRejectedValue(new Error('down'));
    await expect(ask(report)).resolves.toBeUndefined();
    expect(await told()).toHaveLength(4);

    // A manager who sees everyone's has the company's notice already.
    await clearAll();
    sent.mockResolvedValue({});
    await signInAs(MANAGER, 'admin');
    await ask(report);
    expect(await told()).toEqual([{ employee_id: null, message }]);
    tokens.manager = await signInAs(MANAGER, 'manager');
  });

  it('keeps pay, advances and reviews with their owner and whoever runs them', async () => {
    const mine = ids[report];
    const one = async (text: string, params: unknown[]) =>
      (await h.sql<{ id: string }>(text, params))[0].id;
    const loan = await one(
      `insert into salary_advance (company_id, employee_id, name, amount, tenure_months, preferred_monthly_payment, status)
       values ($1, $2, 'Rent', 50000, 5, 10000, 'approved') returning id`,
      [companyId, mine],
    );
    const seen = async (path: string) => {
      const got: Record<string, number> = {};
      for (const who of [
        'employee',
        'manager',
        'recruiter',
        'payroll',
        'hr',
        'owner',
        'otherHr',
      ]) {
        got[who] = await get(who, path);
      }
      return got;
    };
    const everyone = {
      employee: 200,
      manager: 403,
      recruiter: 403,
      payroll: 200,
      hr: 200,
      owner: 200,
      otherHr: 404,
    };
    expect(await seen(`salary-advance/employee/${mine}`)).toEqual(everyone);
    expect(await seen(`salary-advance/repayments/${mine}`)).toEqual(everyone);
    expect(await seen(`salary-advance/history/${mine}`)).toEqual(everyone);
    // An employee has their own list instead.
    expect(await seen(`salary-advance/${loan}`)).toEqual({
      ...everyone,
      employee: expect.any(Number),
    });

    const send = async (
      who: string,
      method: string,
      path: string,
      body: object,
    ) =>
      (
        await h.api(method, `/api/salary-advance/${path}`, {
          token: tokens[who],
          body,
        })
      ).status;
    // Asked for, repaid or decided in someone else's name.
    const ask = {
      amount: 50000,
      name: 'Rent',
      tenureMonths: 5,
      preferredMonthlyPayment: 10000,
    };
    expect(await send('manager', 'POST', `request/${mine}`, ask)).toBe(403);
    expect(await send('otherHr', 'POST', `request/${mine}`, ask)).toBe(404);
    expect(
      await send('manager', 'POST', `repay/${loan}`, { amount: 5000 }),
    ).toBe(403);
    expect(
      await send('otherHr', 'POST', `repay/${loan}`, { amount: 5000 }),
    ).toBe(404);
    expect(
      await send('otherHr', 'PATCH', `update-status/${loan}`, {
        status: 'rejected',
      }),
    ).toBe(404);
    const [row] = await h.sql<{ status: string; total_paid: string }>(
      'select status, total_paid from salary_advance where id = $1',
      [loan],
    );
    expect(row.status).toBe('approved');
    expect(Number(row.total_paid)).toBe(0);
    expect(
      await send('employee', 'POST', `repay/${loan}`, { amount: 5000 }),
    ).toBe(201);

    // What someone has been lent: their own, their manager's team, and HR.
    expect(await seen(`assets/employee/${mine}`)).toMatchObject({
      employee: 200,
      manager: 200,
      recruiter: 403,
      hr: 200,
      owner: 200,
    });
    const deductions = await seen(`deductions/employee-deductions/${mine}`);
    expect(deductions).toMatchObject({
      employee: 403,
      manager: 403,
      otherHr: 404,
    });
  });

  it('opens a payslip for its owner and payroll only', async () => {
    const payslips = h.get(PayslipService);
    const id = '00000000-0000-4000-8000-000000000001';
    const found = jest.spyOn(payslips, 'getEmployeePayslip').mockResolvedValue({
      id,
      companyId,
      employeeId: ids[report],
      payroll_month: '2026-11',
      pdf_url: `payslips/${companyId}/${id}.pdf`,
    } as never);
    const got: Record<string, number> = {};
    const pdf: Record<string, number> = {};
    for (const who of [
      'employee',
      'manager',
      'recruiter',
      'payroll',
      'hr',
      'otherHr',
    ]) {
      got[who] = await get(who, `payslip/employee-payslip/${id}`);
      pdf[who] = await get(who, `payslip/employee-payslip/${id}/pdf`);
    }
    found.mockRestore();
    const allowed = {
      employee: 200,
      manager: 403,
      recruiter: 403,
      payroll: 200,
      hr: 200,
      otherHr: 404,
    };
    expect(got).toEqual(allowed);
    expect(pdf).toEqual(allowed);
  });

  describe('hiring', () => {
    let owned: Record<
      'job' | 'application' | 'interview' | 'offer' | 'stage' | 'template',
      string
    >;

    beforeAll(async () => {
      const one = async (text: string, params: unknown[]) =>
        (await h.sql<{ id: string }>(text, params))[0].id;
      const [{ id: userId }] = await h.sql<{ id: string }>(
        'select id from users where company_id = $1 limit 1',
        [companyId],
      );
      const job = await one(
        `insert into job_postings (company_id, created_by, title, job_type, employment_type)
         values ($1, $2, 'Engineer',
           (enum_range(null::job_type))[1], (enum_range(null::employment_type))[1])
         returning id`,
        [companyId, userId],
      );
      const candidate = await one(
        'insert into candidates (full_name, email) values ($1, $2) returning id',
        ['Ada Obi', `ada-${run}@example.test`],
      );
      const stage = await one(
        `insert into pipeline_stages (job_id, name, "order") values ($1, 'Applied', 1) returning id`,
        [job],
      );
      const application = await one(
        'insert into applications (job_id, candidate_id, current_stage) values ($1, $2, $3) returning id',
        [job, candidate, stage],
      );
      const interview = await one(
        `insert into interviews (application_id, stage, scheduled_for, duration_mins)
         values ($1, (enum_range(null::interview_stage))[1], now(), 30) returning id`,
        [application],
      );
      const template = await one(
        `insert into offer_letter_templates (company_id, name, content)
         values ($1, 'Letter', 'Dear {{candidateFullName}}, {{baseSalary}}') returning id`,
        [companyId],
      );
      const offer = await one(
        `insert into offers (company_id, application_id, template_id, pdf_data)
         values ($1, $2, $3, '{"baseSalary":"900000"}') returning id`,
        [companyId, application, template],
      );
      owned = { job, application, interview, offer, stage, template };
    });

    it('opens offers, applicants and interviews in the company they belong to', async () => {
      const { job, application, interview, offer, template } = owned;
      for (const path of [
        `offers/variables/${offer}`,
        `offers/variables?templateId=${template}&applicationId=${application}`,
        `applications/list/${job}`,
        `applications/${application}`,
        `interviews/${interview}`,
        `interviews/application/${application}`,
        `interviews/${interview}/feedback`,
      ]) {
        // Ours first, so nothing saved for us can reach them.
        const ours = await get('owner', path);
        const theirs = await h.api('GET', `/api/${path}`, {
          token: tokens.otherHr,
        });
        const fine = path.startsWith('offers/variables?') ? [200, 400] : [200];
        expect(fine).toContain(ours);
        expect([path, theirs.status]).toEqual([path, 404]);
        expect(JSON.stringify(theirs.json)).not.toMatch(/Ada|900000/);
      }
      expect(await get('recruiter', `offers/variables/${offer}`)).toBe(200);
      expect(await get('employee', `offers/variables/${offer}`)).toBe(403);
    });

    it('changes them only from there too', async () => {
      const { application, interview, stage, template } = owned;
      const change = async (
        who: string,
        method: string,
        path: string,
        body: unknown,
      ) =>
        (await h.api(method, `/api/${path}`, { token: tokens[who], body }))
          .status;
      const move = { applicationId: application, newStageId: stage };
      const status = { applicationId: application, newStatus: 'rejected' };
      expect(
        await change('otherHr', 'PATCH', 'applications/move-stage', move),
      ).toBe(404);
      expect(
        await change('otherHr', 'PATCH', 'applications/change-status', status),
      ).toBe(404);
      expect(
        await change('otherHr', 'POST', `interviews/${interview}/feedback`, {
          scores: [{ criterionId: stage, score: 3 }],
        }),
      ).toBe(404);
      expect(
        await change('otherHr', 'POST', 'offers', {
          applicationId: application,
          templateId: template,
          newStageId: stage,
          pdfData: { baseSalary: '1', candidateFullName: 'x' },
        }),
      ).toBe(404);
      const [row] = await h.sql<{ status: string }>(
        'select status from applications where id = $1',
        [application],
      );
      expect(row.status).not.toBe('rejected');
      expect(
        await change('owner', 'PATCH', 'applications/move-stage', move),
      ).toBe(200);
      expect(
        await change('owner', 'PATCH', 'applications/change-status', status),
      ).toBe(200);
    });
  });
});
