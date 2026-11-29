import * as bcrypt from 'bcryptjs';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * KPIs: a measured task has a unit, a starting value, a target and a
 * direction. Check-ins log the figure so far, which can go down as well as
 * up; progress follows from it, and the task completes at the target. The
 * target is the manager's to change once the task is under way.
 *
 * In the demo company Chidi manages Sani; Zainab runs another team; Ifeoma
 * is an HR manager.
 */
describe('KPIs', () => {
  let h: Harness;
  let run: string;
  let cycleId: string;
  let taskId: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

  type Kpi = {
    unit: string;
    start: number;
    target: number;
    direction: string;
    actual: number | null;
    achievement: number;
    status: string;
  };
  type Task = { id: string; status: string; progress: number; kpi: Kpi | null };

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session.token!;
  }

  const detail = async (token = tokens['chidi.nwosu']) => {
    const res = await h.api('GET', `/api/performance-goals/${taskId}`, {
      token,
    });
    expect(res.status).toBe(200);
    return res.json.data as Task & {
      updates: { progress: number; value: string | null }[];
    };
  };

  const log = (body: Record<string, unknown>, name = 'sani.yusuf') =>
    h.api('POST', `/api/performance-goals/${taskId}/progress`, {
      token: tokens[name],
      body,
    });

  const kpis = async (name: string, scope: 'mine' | 'team') => {
    const res = await h.api(
      'GET',
      `/api/performance-goals/kpis?scope=${scope}&cycleId=${cycleId}`,
      { token: tokens[name] },
    );
    expect(res.status).toBe(200);
    return res.json.data.tasks as (Task & { employeeId: string })[];
  };

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    await addReferenceData(h, hr.companyId);
    const hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);

    for (const name of [
      'chidi.nwosu',
      'sani.yusuf',
      'zainab.bello',
      'ifeoma.nnaji',
    ]) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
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
        token: hrToken,
        body: { name: 'This quarter', startDate: day(-30), endDate: day(60) },
      });
      expect(cycle.status).toBeLessThan(300);
      cycleId = cycle.json.data.id;
    }
  });
  afterAll(() => h?.stop());

  it('refuses a target on the wrong side of the starting value', async () => {
    const res = await h.api('POST', '/api/performance-goals', {
      token: tokens['chidi.nwosu'],
      body: {
        title: 'Cut cost per hire',
        status: 'active',
        cycleId,
        employeeId: ids['sani.yusuf'],
        kpiUnit: 'currency',
        kpiStart: 300_000,
        kpiTarget: 400_000,
        kpiDirection: 'decrease',
      },
    });
    expect(res.status).toBe(400);
    expect(res.json.error.message).toMatch(/below the starting value/);
  });

  it('creates a measured task with its target', async () => {
    const res = await h.api('POST', '/api/performance-goals', {
      token: tokens['chidi.nwosu'],
      body: {
        title: 'Q4 sales',
        status: 'active',
        cycleId,
        employeeId: ids['sani.yusuf'],
        kpiUnit: 'currency',
        kpiTarget: 10_000_000,
      },
    });
    expect(res.status).toBeLessThan(300);
    taskId = res.json.data[0].id;

    const task = await detail();
    expect(task.kpi).toMatchObject({
      unit: 'currency',
      start: 0,
      target: 10_000_000,
      direction: 'increase',
      actual: null,
      achievement: 0,
    });
  });

  it('logs figures, which can go down, and works out progress from them', async () => {
    expect((await log({ value: 4_000_000, note: 'Two deals' })).status).toBe(
      201,
    );
    expect((await detail()).progress).toBe(40);

    // A refund: lower than last time, which a milestone task would refuse.
    expect((await log({ value: 3_500_000 })).status).toBe(201);
    const task = await detail();
    expect(task.progress).toBe(35);
    expect(task.kpi?.actual).toBe(3_500_000);
    expect(Number(task.updates[0].value)).toBe(3_500_000);

    // The 2.0 app only sends a percentage: it logs the figure it stands for.
    expect((await log({ progress: 45 })).status).toBe(201);
    expect((await detail()).kpi?.actual).toBe(4_500_000);
  });

  it('keeps the target with the manager once the task is under way', async () => {
    const own = await h.api('PATCH', `/api/performance-goals/${taskId}`, {
      token: tokens['sani.yusuf'],
      body: { kpiTarget: 5_000_000 },
    });
    expect(own.status).toBeLessThan(300);
    expect((await detail()).kpi?.target).toBe(10_000_000);

    const manager = await h.api('PATCH', `/api/performance-goals/${taskId}`, {
      token: tokens['chidi.nwosu'],
      body: { kpiTarget: 9_000_000 },
    });
    expect(manager.status).toBeLessThan(300);
    const task = await detail();
    expect(task.kpi?.target).toBe(9_000_000);
    expect(task.progress).toBe(50); // 4.5m of 9m
  });

  it('completes at the target, then takes only a better figure', async () => {
    expect((await log({ value: 9_000_000 })).status).toBe(201);
    let task = await detail();
    expect(task.status).toBe('completed');
    expect(task.kpi?.status).toBe('achieved');

    expect((await log({ value: 8_000_000 })).status).toBe(400);
    expect((await log({ value: 10_800_000 })).status).toBe(201);
    task = await detail();
    expect(task.progress).toBe(100);
    expect(task.kpi?.achievement).toBe(120);
  });

  it('lists KPIs for the owner, their manager and HR, not other teams', async () => {
    const has = (rows: { id: string }[]) => rows.some((t) => t.id === taskId);
    const mine = await kpis('sani.yusuf', 'mine');
    expect(has(mine)).toBe(true);
    expect(mine.every((t) => t.employeeId === ids['sani.yusuf'])).toBe(true);

    expect(has(await kpis('chidi.nwosu', 'team'))).toBe(true);
    expect(has(await kpis('chidi.nwosu', 'mine'))).toBe(false);
    expect(has(await kpis('ifeoma.nnaji', 'team'))).toBe(true);
    expect(has(await kpis('zainab.bello', 'team'))).toBe(false);
  });

  it('leaves milestone tasks as they were', async () => {
    const res = await h.api('POST', '/api/performance-goals', {
      token: tokens['chidi.nwosu'],
      body: {
        title: 'Write the playbook',
        status: 'active',
        cycleId,
        employeeId: ids['sani.yusuf'],
      },
    });
    const id = res.json.data[0].id as string;
    const post = (progress: number) =>
      h.api('POST', `/api/performance-goals/${id}/progress`, {
        token: tokens['sani.yusuf'],
        body: { progress },
      });
    expect((await post(60)).status).toBe(201);
    expect((await post(40)).status).toBe(400);

    const task = (
      await h.api('GET', `/api/performance-goals/${id}`, {
        token: tokens['chidi.nwosu'],
      })
    ).json.data as Task;
    expect(task.kpi).toBeNull();
    expect(task.progress).toBe(60);
  });
});
