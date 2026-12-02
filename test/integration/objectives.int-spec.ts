import * as bcrypt from 'bcryptjs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Editing objectives: the title, the description and, for a team objective,
 * the company objective it supports. HR can edit any, anyone else only
 * their own.
 *
 * In the demo company Chidi and Zainab each manage a team; the company was
 * registered by an HR manager.
 */
describe('Objectives', () => {
  let h: Harness;
  let run: string;
  let cycleId: string;
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

  type Objective = {
    id: string;
    parentId: string | null;
    level: string;
    title: string;
    description: string | null;
    canEdit: boolean;
  };

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session.token!;
  }

  const create = async (
    as: string,
    body: { level: 'company' | 'team'; title: string; parentId?: string },
  ) => {
    const res = await h.api('POST', '/api/performance-objectives', {
      token: tokens[as],
      body: { cycleId, ...body },
    });
    expect(res.status).toBeLessThan(300);
    return res.json.data as Objective;
  };

  const edit = (as: string, id: string, body: Record<string, unknown>) =>
    h.api('PATCH', `/api/performance-objectives/${id}`, {
      token: tokens[as],
      body,
    });

  const listed = async (as: string, id: string) => {
    const res = await h.api(
      'GET',
      `/api/performance-objectives?cycleId=${cycleId}`,
      { token: tokens[as] },
    );
    expect(res.status).toBe(200);
    return (res.json.data.objectives as Objective[]).find((o) => o.id === id);
  };

  let growth: Objective;
  let margins: Objective;
  let team: Objective;

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    await addReferenceData(h, hr.companyId);
    tokens.hr = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, tokens.hr, run);
    for (const name of ['chidi.nwosu', 'zainab.bello']) {
      tokens[name] = await signInAs(name);
    }

    const [running] = await h.sql<{ id: string }>(
      `select id from performance_cycles
        where company_id = $1 and start_date <= current_date and end_date >= current_date`,
      [hr.companyId],
    );
    if (running) {
      cycleId = running.id;
    } else {
      const cycle = await h.api('POST', '/api/performance-cycle', {
        token: tokens.hr,
        body: { name: 'This quarter', startDate: day(-30), endDate: day(60) },
      });
      expect(cycle.status).toBeLessThan(300);
      cycleId = cycle.json.data.id;
    }

    growth = await create('hr', { level: 'company', title: 'Grow sales' });
    margins = await create('hr', { level: 'company', title: 'Better margins' });
    team = await create('chidi.nwosu', {
      level: 'team',
      title: 'Faster deliveries',
      parentId: growth.id,
    });
  });
  afterAll(() => h?.stop());

  it('lets a manager edit their team objective, including what it supports', async () => {
    const res = await edit('chidi.nwosu', team.id, {
      title: 'Deliveries within a day',
      description: 'Lagos first',
      parentId: margins.id,
    });
    expect(res.status).toBe(200);
    expect(await listed('chidi.nwosu', team.id)).toMatchObject({
      title: 'Deliveries within a day',
      description: 'Lagos first',
      parentId: margins.id,
      canEdit: true,
    });

    const [logged] = await h.sql<{ details: string; changes: any }>(
      `select details, changes from audit_logs
        where entity_id = $1 and action = 'update'`,
      [team.id],
    );
    expect(logged.details).toBe(
      'Edited team objective: Deliveries within a day',
    );
    expect(logged.changes.before).toMatchObject({
      title: 'Faster deliveries',
      parentId: growth.id,
    });
  });

  it('clears the description and what it supports', async () => {
    const res = await edit('chidi.nwosu', team.id, {
      description: '',
      parentId: null,
    });
    expect(res.status).toBe(200);
    expect(await listed('chidi.nwosu', team.id)).toMatchObject({
      title: 'Deliveries within a day',
      description: null,
      parentId: null,
    });
  });

  it('leaves another manager’s team objective alone, but lets HR edit it', async () => {
    expect((await listed('zainab.bello', team.id))?.canEdit).toBe(false);
    expect(
      (await edit('zainab.bello', team.id, { title: 'Mine now' })).status,
    ).toBe(403);

    const res = await edit('hr', team.id, { parentId: growth.id });
    expect(res.status).toBe(200);
    expect((await listed('hr', team.id))?.parentId).toBe(growth.id);
  });

  it('only links a team objective to a live company objective', async () => {
    const other = await create('chidi.nwosu', {
      level: 'team',
      title: 'Fewer returns',
    });
    // Not to another team objective, or itself.
    expect(
      (await edit('chidi.nwosu', team.id, { parentId: other.id })).status,
    ).toBe(400);
    expect(
      (await edit('chidi.nwosu', team.id, { parentId: team.id })).status,
    ).toBe(400);
    // A company objective supports nothing.
    expect((await edit('hr', margins.id, { parentId: growth.id })).status).toBe(
      400,
    );

    // Nor to one that's archived.
    const old = await create('hr', { level: 'company', title: 'Old plan' });
    await h.api('DELETE', `/api/performance-objectives/${old.id}`, {
      token: tokens.hr,
    });
    expect(
      (await edit('chidi.nwosu', team.id, { parentId: old.id })).status,
    ).toBe(400);
    expect((await listed('hr', team.id))?.parentId).toBe(growth.id);
  });

  it('can’t edit an archived objective', async () => {
    const gone = await create('hr', { level: 'company', title: 'Gone' });
    await h.api('DELETE', `/api/performance-objectives/${gone.id}`, {
      token: tokens.hr,
    });
    expect((await edit('hr', gone.id, { title: 'Back' })).status).toBe(404);
  });

  it('won’t create a team objective under another team objective', async () => {
    const res = await h.api('POST', '/api/performance-objectives', {
      token: tokens['chidi.nwosu'],
      body: { cycleId, level: 'team', title: 'Nested', parentId: team.id },
    });
    expect(res.status).toBe(400);
  });
});
