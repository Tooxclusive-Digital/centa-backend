import * as bcrypt from 'bcryptjs';

import { addReferenceData } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Onboarding holds people's personal and bank details, and finishing it makes
 * someone active. HR reaches it for their own company; a new joiner reaches
 * only their own; nobody else does.
 */
describe('who can reach someone’s onboarding', () => {
  let h: Harness;
  let run: string;
  let hr: string;
  let companyId: string;
  let otherHr: string;
  let otherCompanyId: string;

  const FIELDS = {
    dateOfBirth: '1995-04-02',
    gender: 'female',
    phone: '+2348030000000',
    address: '1 Allen Avenue',
    country: 'Nigeria',
  };

  const template = async (company: string, name = `Welcome ${h.unique()}`) => {
    const [{ id }] = await h.sql<{ id: string }>(
      `insert into onboarding_templates (company_id, name) values ($1, $2) returning id`,
      [company, name],
    );
    await h.sql(
      `insert into onboarding_template_checklists (template_id, title, assignee, "order")
       values ($1, 'Fill Out Personal Details', 'employee', 1), ($1, 'Give them a laptop', 'hr', 2)`,
      [id],
    );
    return id;
  };

  /** Someone added with onboarding tasks, and signed in. */
  const joiner = async (more: Record<string, unknown> = {}) => {
    const email = `joiner-${h.unique()}@${run}.example.com`;
    const added = await h.api('POST', '/api/employees/multi', {
      token: hr,
      body: {
        firstName: 'New',
        lastName: 'Joiner',
        email,
        employmentStartDate: '2026-01-05',
        onboardingTemplateId: await template(companyId),
        ...more,
      },
    });
    if (added.status !== 201) throw new Error(JSON.stringify(added.json));
    const [{ id }] = await h.sql<{ id: string }>(
      'select id from employees where email = $1',
      [email],
    );
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Passw0rd!', 6),
      email,
    ]);
    const { token } = await h.signIn(email, 'Passw0rd!');
    if (!token) throw new Error('The new joiner couldn’t sign in');
    return { id, token };
  };

  const statusOf = async (id: string) => {
    const [row] = await h.sql<{ employment_status: string }>(
      'select employment_status from employees where id = $1',
      [id],
    );
    return row.employment_status;
  };

  const tasksOf = (id: string) =>
    h.sql<{ checklist_id: string; status: string; title: string }>(
      `select s.checklist_id, s.status, c.title from employee_checklist_status s
         join onboarding_template_checklists c on c.id = s.checklist_id
        where s.employee_id = $1 order by c."order"`,
      [id],
    );

  const submit = (token: string, id: string, more = {}) =>
    h.api('POST', '/api/onboarding/employee', {
      token,
      body: { ...FIELDS, ...more, employeeId: id },
    });

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const a = await h.registerCompany('hr_manager');
    const b = await h.registerCompany('hr_manager');
    companyId = a.companyId;
    otherCompanyId = b.companyId;
    await addReferenceData(h, companyId);
    hr = (await h.signIn(a.email, a.password)).token!;
    otherHr = (await h.signIn(b.email, b.password)).token!;
  });
  afterAll(() => h?.stop());

  it('lets a new joiner see and send their own, which makes them active', async () => {
    const me = await joiner();
    const seen = await h.api(
      'GET',
      `/api/onboarding/employees-onboarding/${me.id}`,
      { token: me.token },
    );
    expect(seen.status).toBe(200);
    expect(seen.data.checklist).toHaveLength(2);

    expect((await submit(me.token, me.id)).status).toBe(201);
    expect(await statusOf(me.id)).toBe('active');
    expect((await tasksOf(me.id)).map((task) => task.status)).toEqual([
      'completed',
      'pending',
    ]);
  });

  it('adds what they send to what HR already filled in', async () => {
    const me = await joiner({
      phone: '08031111111',
      state: 'Lagos',
      bankName: 'Access Bank',
      bankAccountNumber: '0123456789',
      bankAccountName: 'New Joiner',
      tin: '1234567',
    });
    const secrets = () =>
      h.sql<{ tin: string; pension_pin: string }>(
        'select tin, pension_pin from employee_financials where employee_id = $1',
        [me.id],
      );
    const [before] = await secrets();
    const sent = await submit(me.token, me.id, { tin: '', pensionPin: 'PEN1' });
    expect(sent.status).toBe(201);

    const profiles = await h.sql<{ phone: string; state: string }>(
      'select phone, state from employee_profiles where employee_id = $1',
      [me.id],
    );
    expect(profiles).toEqual([{ phone: '+2348030000000', state: 'Lagos' }]);
    const finance = await secrets();
    expect(finance).toHaveLength(1);
    // Left blank, so HR's stays.
    expect(finance[0].tin).toBe(before.tin);
    expect(finance[0].pension_pin).toBeTruthy();
  });

  it('keeps a colleague out', async () => {
    const [them, colleague] = [await joiner(), await joiner()];
    const { token } = colleague;
    const [task] = await tasksOf(them.id);
    const tries = [
      await h.api('GET', '/api/onboarding/employees', { token }),
      await h.api('GET', `/api/onboarding/employees-onboarding/${them.id}`, {
        token,
      }),
      await submit(token, them.id),
      await h.api('PATCH', `/api/onboarding/employee-checklist/${them.id}`, {
        token,
        body: { checklistId: task.checklist_id, status: 'completed' },
      }),
      // Nor can they tick off their own without doing them.
      await h.api(
        'PATCH',
        `/api/onboarding/employee-checklist/${colleague.id}`,
        {
          token,
          body: {
            checklistId: (await tasksOf(colleague.id))[0].checklist_id,
            status: 'completed',
          },
        },
      ),
    ];
    expect(tries.map((res) => res.status)).toEqual([403, 403, 403, 403, 403]);
    expect(await statusOf(them.id)).toBe('onboarding');
    expect(await statusOf(colleague.id)).toBe('onboarding');
  });

  it('keeps another company’s HR out', async () => {
    const them = await joiner();
    const [task] = await tasksOf(them.id);
    const tries = [
      await h.api('GET', `/api/onboarding/employees-onboarding/${them.id}`, {
        token: otherHr,
      }),
      await submit(otherHr, them.id),
      await h.api('PATCH', `/api/onboarding/employee-checklist/${them.id}`, {
        token: otherHr,
        body: { checklistId: task.checklist_id, status: 'completed' },
      }),
    ];
    expect(tries.map((res) => res.status)).toEqual([404, 404, 404]);
    expect(await statusOf(them.id)).toBe('onboarding');
    const saved = await h.sql(
      'select 1 from employee_profiles where employee_id = $1',
      [them.id],
    );
    expect(saved).toEqual([]);
  });

  it('lets HR list them, tick a task and send details for them', async () => {
    const them = await joiner();
    const list = await h.api('GET', '/api/onboarding/employees', { token: hr });
    expect(list.status).toBe(200);
    expect(
      (list.data as { employeeId: string }[]).map((row) => row.employeeId),
    ).toContain(them.id);

    const laptop = (await tasksOf(them.id))[1];
    const tick = (checklistId: string) =>
      h.api('PATCH', `/api/onboarding/employee-checklist/${them.id}`, {
        token: hr,
        body: { checklistId, status: 'completed' },
      });
    expect((await tick(laptop.checklist_id)).status).toBe(200);
    // A task that isn't theirs changes nothing.
    expect((await tick(them.id)).status).toBe(404);
    expect(await statusOf(them.id)).toBe('onboarding');
    expect((await submit(hr, them.id)).status).toBe(201);
    expect(await statusOf(them.id)).toBe('active');
  });

  it('keeps what HR ticked when the joiner sends their form', async () => {
    const templateId = await template(companyId);
    // Their own step, with nothing to fill in: HR ticks it after the call.
    await h.sql(
      `insert into onboarding_template_checklists (template_id, title, assignee, "order")
       values ($1, 'Attend induction call', 'employee', 3)`,
      [templateId],
    );
    const me = await joiner({ onboardingTemplateId: templateId });
    const [, laptop, call] = await tasksOf(me.id);
    const tick = (checklistId: string) =>
      h.api('PATCH', `/api/onboarding/employee-checklist/${me.id}`, {
        token: hr,
        body: { checklistId, status: 'completed' },
      });
    const statuses = async () =>
      (await tasksOf(me.id)).map((task) => task.status);

    expect((await tick(call.checklist_id)).status).toBe(200);
    expect((await submit(me.token, me.id)).status).toBe(201);
    expect(await statuses()).toEqual(['completed', 'pending', 'completed']);
    expect(await statusOf(me.id)).toBe('active');

    // Sending it again with less in it keeps the steps that are done.
    const again = await submit(me.token, me.id, { address: '' });
    expect(again.status).toBe(201);
    expect(await statuses()).toEqual(['completed', 'pending', 'completed']);

    expect((await tick(laptop.checklist_id)).status).toBe(200);
    const [{ status }] = await h.sql<{ status: string }>(
      'select status from employee_onboarding where employee_id = $1',
      [me.id],
    );
    expect(status).toBe('completed');
  });

  it('puts them on probation, not active, while it lasts', async () => {
    const templateId = await template(companyId);
    const me = await joiner({
      onboardingTemplateId: templateId,
      probationEndDate: '2099-01-01',
    });
    expect((await submit(me.token, me.id)).status).toBe(201);
    expect(await statusOf(me.id)).toBe('probation');
  });

  it('keeps task templates to the company that made them', async () => {
    const ours = await template(companyId, `Ours ${run}`);
    const theirs = await template(otherCompanyId, `Theirs ${run}`);
    const [shared] = await h.sql<{ id: string }>(
      `insert into onboarding_templates (company_id, name, is_global) values (null, $1, true) returning id`,
      [`Shared ${run}`],
    );
    const read = (id: string) =>
      h.api('GET', `/api/onboarding-seeder/single-template/${id}`, {
        token: hr,
      });
    const rename = (id: string) =>
      h.api('PATCH', `/api/onboarding-seeder/update-template/${id}`, {
        token: hr,
        body: {
          name: 'Renamed',
          description: '',
          fields: [
            {
              fieldKey: 'phone',
              label: 'Phone',
              fieldType: 'text',
              tag: 'profile',
              required: true,
              order: 0,
            },
          ],
          checklist: [
            {
              title: 'Say hello',
              assignee: 'employee',
              dueDaysAfterStart: 1,
              order: 0,
            },
          ],
        },
      });

    const templates = [ours, theirs, shared.id];
    const reads: number[] = [];
    for (const id of templates) reads.push((await read(id)).status);
    expect(reads).toEqual([200, 404, 200]);
    const writes: number[] = [];
    for (const id of templates) writes.push((await rename(id)).status);
    expect(writes).toEqual([200, 404, 404]);
    const names = await h.sql<{ name: string }>(
      'select name from onboarding_templates where id = any($1) order by name',
      [templates],
    );
    expect(names.map((row) => row.name)).toEqual([
      'Renamed',
      `Shared ${run}`,
      `Theirs ${run}`,
    ]);
    await h.sql('delete from onboarding_templates where id = $1', [shared.id]);
  });
});
