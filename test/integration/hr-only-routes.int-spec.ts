import * as bcrypt from 'bcryptjs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Offboarding, performance reports and the older appraisals are HR's. Staff
 * and managers are refused, and another company's HR can't reach the records.
 */
describe('offboarding, performance reports and appraisals', () => {
  let h: Harness;
  let run: string;
  let hr: string;
  let otherHr: string;
  let companyId: string;
  let otherCompanyId: string;
  let otherUserId: string;
  let employee: string;
  let manager: string;
  const ids: Record<string, string> = {};

  const emailOf = (name: string) => `${name}@${run}.example.com`;

  const signInAs = async (name: string) => {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 6),
      emailOf(name),
    ]);
    return (await h.signIn(emailOf(name), 'Password123!')).token!;
  };

  const status = async (
    token: string,
    method: string,
    path: string,
    body?: unknown,
  ) => (await h.api(method, `/api/${path}`, { token, body })).status;

  const insert = async (text: string, params: unknown[]) =>
    (await h.sql<{ id: string }>(`${text} returning id`, params))[0].id;

  const cycle = (company: string) =>
    insert(
      `insert into performance_appraisal_cycles (company_id, name, start_date, end_date, status)
       values ($1, $2, '2026-01-01', '2026-12-31', 'active')`,
      [company, `Cycle ${h.unique()}`],
    );

  const appraisal = async (person = 'amara.okafor') =>
    insert(
      `insert into performance_appraisals (company_id, cycle_id, employee_id, manager_id, final_score)
       values ($1, $2, $3, $4, 80)`,
      [companyId, await cycle(companyId), ids[person], ids['tunde.bakare']],
    );

  const read = async (id: string) =>
    (
      await h.sql<Record<string, unknown>>(
        'select final_score, manager_id, employee_id, cycle_id from performance_appraisals where id = $1',
        [id],
      )
    )[0];

  /** A competency the person's job role expects, and the entry for it. */
  const competency = async (person: string) => {
    const [{ job_role_id }] = await h.sql<{ job_role_id: string }>(
      'select job_role_id from employees where id = $1',
      [ids[person]],
    );
    const level = await insert(
      'insert into performance_competency_levels (name, weight) values ($1, 1)',
      [`Level ${h.unique()}`],
    );
    const id = await insert(
      'insert into performance_competencies (company_id, name) values ($1, $2)',
      [companyId, `Teamwork ${h.unique()}`],
    );
    await insert(
      `insert into performance_role_competency_expectations (company_id, role_id, competency_id, expected_level_id)
       values ($1, $2, $3, $4)`,
      [companyId, job_role_id, id, level],
    );
    return { competencyId: id, expectedLevelId: level };
  };

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const a = await h.registerCompany('hr_manager');
    const b = await h.registerCompany('hr_manager');
    companyId = a.companyId;
    otherCompanyId = b.companyId;
    otherUserId = b.userId;
    await addReferenceData(h, companyId);
    hr = (await h.signIn(a.email, a.password)).token!;
    otherHr = (await h.signIn(b.email, b.password)).token!;
    await importDemoEmployees(h, hr, run);
    for (const name of ['tunde.bakare', 'amara.okafor', 'sani.yusuf']) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
    }
    // Tunde is on the employee role and has Amara reporting to him.
    await h.api(
      'PATCH',
      `/api/employees/assign-manager/${ids['amara.okafor']}`,
      { token: hr, body: { managerId: ids['tunde.bakare'] } },
    );
    employee = await signInAs('sani.yusuf');
    manager = await signInAs('tunde.bakare');
  });
  afterAll(() => h?.stop());

  it('keeps staff and managers out of offboarding', async () => {
    const them = ids['amara.okafor'];
    const routes: [string, string][] = [
      ['GET', 'offboarding'],
      ['GET', `offboarding/${them}`],
      ['GET', `offboarding/employee/${them}`],
      ['GET', `offboarding/employee/${them}/current`],
      ['GET', `offboarding/employee/${them}/record`],
      ['POST', 'offboarding/begin'],
      ['POST', `offboarding/${them}/details`],
      ['POST', `offboarding/${them}/cancel`],
      ['POST', `offboarding/${them}/checklist`],
      ['PATCH', `offboarding/${them}`],
      ['PATCH', `offboarding/checklist/${them}`],
      ['PATCH', 'offboarding/update-checklist'],
      ['DELETE', `offboarding/${them}`],
      ['DELETE', `offboarding/${them}/checklist/${them}`],
      ['GET', 'offboarding-config'],
      ['POST', 'offboarding-config/seed'],
      ...['type', 'reason', 'checklist'].flatMap((kind): [string, string][] => [
        ['POST', `offboarding-config/${kind}`],
        ['PATCH', `offboarding-config/${kind}/${them}`],
        ['DELETE', `offboarding-config/${kind}/${them}`],
      ]),
    ];
    for (const [method, path] of routes) {
      const body = method === 'GET' || method === 'DELETE' ? undefined : {};
      const got = [
        await status(employee, method, path, body),
        await status(manager, method, path, body),
      ];
      expect([method, path, ...got]).toEqual([method, path, 403, 403]);
    }
    expect(await status(hr, 'GET', 'offboarding')).toBe(200);
    expect(await status(hr, 'GET', 'offboarding-config')).toBe(200);
    expect(await status(hr, 'GET', `offboarding/employee/${them}/record`)).toBe(
      200,
    );
  });

  it('keeps performance reports for HR, and the overview for managers too', async () => {
    const reports = [
      'reports-filters',
      'goal-report',
      'feedback-report?type=peer',
      'assessment-report',
      'appraisal-report',
      'competency-heatmap',
      'top-employees',
      'export-goal-report',
      'export-feedback-report?type=peer',
      'export-appraisal-report',
      'export-competency-heatmap',
      'export-assessment-report',
      'export-top-employees',
    ];
    for (const report of reports) {
      const path = `performance-report/${report}`;
      const got = [
        await status(employee, 'GET', path),
        await status(manager, 'GET', path),
      ];
      expect([report, ...got]).toEqual([report, 403, 403]);
    }
    for (const report of reports.slice(0, 6)) {
      expect([
        report,
        await status(hr, 'GET', `performance-report/${report}`),
      ]).toEqual([report, 200]);
    }
    const overview = 'performance-report/overview';
    expect(await status(manager, 'GET', overview)).toBe(200);
    expect(await status(hr, 'GET', overview)).toBe(200);
  });

  it('keeps staff and managers out of appraisals', async () => {
    const id = await appraisal('sani.yusuf');
    const { cycle_id: cycleId } = await read(id);
    const routes: [string, string][] = [
      ['GET', 'appraisals/cycle'],
      ['GET', `appraisals/cycle/${cycleId}`],
      ['GET', 'appraisals/cycle/current'],
      ['POST', 'appraisals/cycle'],
      ['PATCH', `appraisals/cycle/${cycleId}`],
      ['DELETE', `appraisals/cycle/${cycleId}`],
      ['POST', 'appraisals'],
      ['GET', `appraisals/${cycleId}/appraisals`],
      ['GET', `appraisals/${id}`],
      ['GET', `appraisals/${ids['sani.yusuf']}/participants`],
      ['PATCH', `appraisals/${id}`],
      ['PATCH', `appraisals/${id}/manager`],
      ['DELETE', `appraisals/${id}`],
      ['GET', `appraisals/${id}/entries`],
      ['POST', `appraisals/${id}/entries`],
      ['DELETE', `appraisals/${id}/restart`],
      ['POST', `appraisals/${ids['sani.yusuf']}/reminder`],
    ];
    for (const [method, path] of routes) {
      const body = method === 'GET' || method === 'DELETE' ? undefined : {};
      const got = [
        await status(employee, method, path, body),
        await status(manager, method, path, body),
      ];
      expect([method, path, ...got]).toEqual([method, path, 403, 403]);
    }
    expect((await read(id)).final_score).toBe(80);
  });

  it('keeps another company’s HR away from appraisals', async () => {
    const id = await appraisal();
    const them = ids['amara.okafor'];
    const entry = await competency('amara.okafor');
    await h.api('POST', `/api/appraisals/${id}/entries`, {
      token: hr,
      body: [{ ...entry, appraisalId: id, notes: 'Ours' }],
    });
    const before = await read(id);

    const theirCycle = await cycle(otherCompanyId);
    const tries: [string, string, unknown?][] = [
      ['GET', `appraisals/${id}`],
      ['GET', `appraisals/${id}/entries`],
      ['POST', `appraisals/${id}/entries`, [{ ...entry, notes: 'Theirs' }]],
      ['DELETE', `appraisals/${id}/restart`],
      ['PATCH', `appraisals/${id}`, { finalScore: 1 }],
      ['PATCH', `appraisals/${id}/manager`, { managerId: them }],
      ['DELETE', `appraisals/${id}`],
      ['POST', `appraisals/${them}/reminder`],
      // Nor can they appraise someone who isn't theirs.
      ['POST', 'appraisals', { employeeId: them, cycleId: theirCycle }],
    ];
    for (const [method, path, body] of tries) {
      const got = await status(otherHr, method, path, body);
      expect([method, path, got]).toEqual([method, path, 404]);
    }
    expect(await read(id)).toEqual(before);
    const notes = await h.sql(
      'select notes from performance_appraisal_entries where appraisal_id = $1',
      [id],
    );
    expect(notes).toEqual([{ notes: 'Ours' }]);
  });

  it('lets HR run their own, but not point them at another company', async () => {
    const stranger = await insert(
      `insert into employees
         (company_id, user_id, first_name, last_name, email, employee_number, employment_start_date)
       values ($1, $2, 'Not', 'Ours', $3, $4, '2026-01-05')`,
      [otherCompanyId, otherUserId, `stranger@${run}.example.com`, `S-${run}`],
    );
    const theirCycle = await cycle(otherCompanyId);
    const ourCycle = await cycle(companyId);
    const create = (employeeId: string, cycleId: string) =>
      h.api('POST', '/api/appraisals', {
        token: hr,
        body: { employeeId, cycleId },
      });
    expect((await create(ids['amara.okafor'], theirCycle)).status).toBe(404);
    const made = await create(ids['amara.okafor'], ourCycle);
    expect(made.status).toBe(201);
    const id = made.data.id as string;

    const change = (body: unknown) =>
      status(hr, 'PATCH', `appraisals/${id}`, body);
    expect(await change({ cycleId: theirCycle })).toBe(404);
    expect(await change({ employeeId: stranger })).toBe(404);
    expect(
      await status(hr, 'PATCH', `appraisals/${id}/manager`, {
        managerId: stranger,
      }),
    ).toBe(404);
    expect(
      await status(hr, 'PATCH', `appraisals/${id}/manager`, {
        managerId: ids['sani.yusuf'],
      }),
    ).toBe(200);

    const entry = await competency('amara.okafor');
    expect(
      await status(hr, 'POST', `appraisals/${id}/entries`, [
        { ...entry, managerLevelId: entry.expectedLevelId, notes: 'Good' },
      ]),
    ).toBe(201);
    const entries = await h.api('GET', `/api/appraisals/${id}/entries`, {
      token: hr,
    });
    expect(entries.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          competencyId: entry.competencyId,
          notes: 'Good',
        }),
      ]),
    );
    expect(await change({ finalScore: 90 })).toBe(200);
    expect(await read(id)).toMatchObject({
      final_score: 90,
      manager_id: ids['sani.yusuf'],
      employee_id: ids['amara.okafor'],
      cycle_id: ourCycle,
    });
    expect(
      await status(hr, 'POST', `appraisals/${ids['amara.okafor']}/reminder`),
    ).toBe(201);
    expect(await status(hr, 'DELETE', `appraisals/${id}/restart`)).toBe(200);
    expect((await read(id)).final_score).toBeNull();
    expect(await status(hr, 'DELETE', `appraisals/${id}`)).toBe(200);
  });
});
