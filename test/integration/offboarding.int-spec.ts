import * as bcrypt from 'bcryptjs';

import { OffboardingService } from 'src/modules/lifecycle/offboarding/offboarding.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/** yyyy-mm-dd, `days` from today. */
const day = (days: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

describe('offboarding', () => {
  let h: Harness;
  let run: string;
  let token: string;
  let companyId: string;
  let otherToken: string;
  let config: {
    types: { id: string; name: string; isGlobal: boolean }[];
    reasons: { id: string; name: string }[];
    checklist: { id: string; name: string; isAssetReturnStep: boolean }[];
  };
  const typeId = (name: string) =>
    config.types.find((t) => t.name === name)!.id;

  const employee = async (email: string) => {
    const [row] = await h.sql<{
      id: string;
      employment_status: string;
      employment_end_date: Date | null;
    }>(
      'select id, employment_status, employment_end_date from employees where email = $1',
      [`${email}@${run}.example.com`],
    );
    return row;
  };

  const start = (employeeId: string, extra: Record<string, unknown> = {}) =>
    h.api('POST', '/api/offboarding/begin', {
      token,
      body: {
        employeeId,
        terminationType: typeId('Fired'),
        terminationReason: config.reasons[0].id,
        terminationDate: day(14),
        checklistItemIds: config.checklist.map((c) => c.id),
        ...extra,
      },
    });

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const company = await h.registerCompany('hr_manager');
    companyId = company.companyId;
    await addReferenceData(h, companyId);
    token = (await h.signIn(company.email, company.password)).token!;
    await importDemoEmployees(h, token, run);
    await h.api('POST', '/api/offboarding-config/seed', { token });
    config = (await h.api('GET', '/api/offboarding-config', { token })).data;

    const other = await h.registerCompany('hr_manager');
    otherToken = (await h.signIn(other.email, other.password)).token!;
  });
  afterAll(() => h?.stop());

  let sessionId: string;
  let ngoziId: string;

  it('starts in one step, with a task per checklist item due on the last day', async () => {
    ngoziId = (await employee('ngozi.eze')).id;
    const res = await start(ngoziId);
    expect(res.status).toBe(201);
    sessionId = res.data.id;

    const page = (
      await h.api('GET', `/api/offboarding/${sessionId}`, { token })
    ).data;
    expect(page.status).toBe('in_progress');
    expect(page.employee.name).toBe('Ngozi Eze');
    // No assets, so the asset-return item adds nothing.
    expect(page.checklist).toHaveLength(
      config.checklist.filter((c) => !c.isAssetReturnStep).length,
    );
    expect(
      page.checklist.every((t: { dueDate: string }) => t.dueDate === day(14)),
    ).toBe(true);
    // Her team needs a new manager before she goes.
    expect(page.directReports.length).toBeGreaterThan(0);
    // Leaving is two weeks away: she is still employed.
    expect((await employee('ngozi.eze')).employment_status).toBe('active');
  });

  it("won't start a second one for the same person", async () => {
    const res = await start(ngoziId);
    expect(res.status).toBe(400);
  });

  it('keeps another company out of it', async () => {
    const page = (
      await h.api('GET', `/api/offboarding/${sessionId}`, { token })
    ).data;
    const taskId = page.checklist[0].id;
    const as = { token: otherToken };
    expect(
      (await h.api('GET', `/api/offboarding/${sessionId}`, as)).status,
    ).toBe(404);
    expect(
      (
        await h.api('PATCH', `/api/offboarding/checklist/${taskId}`, {
          ...as,
          body: { completed: true },
        })
      ).status,
    ).toBe(404);
    expect(
      (
        await h.api('PATCH', '/api/offboarding/update-checklist', {
          ...as,
          body: { checklistItemId: taskId },
        })
      ).status,
    ).toBe(404);
    expect(
      (
        await h.api('PATCH', `/api/offboarding/${sessionId}`, {
          ...as,
          body: { notes: 'x' },
        })
      ).status,
    ).toBe(404);
    expect(
      (await h.api('POST', `/api/offboarding/${sessionId}/cancel`, as)).status,
    ).toBe(404);
    expect(
      (await h.api('DELETE', `/api/offboarding/${sessionId}`, as)).status,
    ).toBe(404);
    expect(
      (
        await h.api('POST', `/api/offboarding/${sessionId}/checklist`, {
          ...as,
          body: { name: 'x' },
        })
      ).status,
    ).toBe(404);
    const theirs = await h.api('GET', '/api/offboarding', as);
    expect(theirs.data).toEqual([]);
    // Nor can they start one for someone who isn't theirs.
    const begin = await h.api('POST', '/api/offboarding/begin', {
      ...as,
      body: {
        employeeId: (await employee('zainab.bello')).id,
        terminationType: typeId('Fired'),
        terminationReason: config.reasons[0].id,
        terminationDate: day(3),
        checklistItemIds: [],
      },
    });
    expect(begin.status).toBe(404);
    // Nothing changed for the owner.
    const after = (
      await h.api('GET', `/api/offboarding/${sessionId}`, { token })
    ).data;
    expect(after.notes).toBeNull();
    expect(after.checklist[0].completed).toBe(false);
  });

  it('ticks and unticks tasks; all done completes it, but she stays until her last day', async () => {
    const page = (
      await h.api('GET', `/api/offboarding/${sessionId}`, { token })
    ).data;
    for (const task of page.checklist) {
      const res = await h.api(
        'PATCH',
        `/api/offboarding/checklist/${task.id}`,
        {
          token,
          body: { completed: true },
        },
      );
      expect(res.status).toBe(200);
    }
    let now = (await h.api('GET', `/api/offboarding/${sessionId}`, { token }))
      .data;
    expect(now.status).toBe('completed');
    expect(now.checklist[0].completedBy.name).toBe('Test Hr');
    expect((await employee('ngozi.eze')).employment_status).toBe('active');

    await h.api('PATCH', `/api/offboarding/checklist/${page.checklist[0].id}`, {
      token,
      body: { completed: false },
    });
    now = (await h.api('GET', `/api/offboarding/${sessionId}`, { token })).data;
    expect(now.status).toBe('in_progress');
    expect(now.checklist[0]).toMatchObject({
      completed: false,
      completedBy: null,
    });
  });

  it('adds and removes a task of its own', async () => {
    const added = await h.api(
      'POST',
      `/api/offboarding/${sessionId}/checklist`,
      {
        token,
        body: {
          name: 'Hand over supplier contacts',
          assignee: 'manager',
          dueOffsetDays: -3,
        },
      },
    );
    expect(added.status).toBe(201);
    let page = (await h.api('GET', `/api/offboarding/${sessionId}`, { token }))
      .data;
    const task = page.checklist.find(
      (t: { name: string }) => t.name === 'Hand over supplier contacts',
    );
    expect(task).toMatchObject({ assignee: 'manager', dueDate: day(11) });

    const removed = await h.api(
      'DELETE',
      `/api/offboarding/${sessionId}/checklist/${task.id}`,
      { token },
    );
    expect(removed.status).toBe(200);
    page = (await h.api('GET', `/api/offboarding/${sessionId}`, { token }))
      .data;
    expect(page.checklist.some((t: { id: string }) => t.id === task.id)).toBe(
      false,
    );
  });

  it('cancels before she leaves', async () => {
    const res = await h.api('POST', `/api/offboarding/${sessionId}/cancel`, {
      token,
    });
    expect(res.status).toBe(201);
    expect(
      (await h.api('GET', `/api/offboarding/${sessionId}`, { token })).status,
    ).toBe(404);
    expect((await employee('ngozi.eze')).employment_status).toBe('active');
  });

  it('leaves at once when the last day has passed, and loses access', async () => {
    const email = `musa.danjuma@${run}.example.com`;
    const person = await employee('musa.danjuma');
    expect(person).toBeDefined();
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      email,
    ]);
    const signedIn = await h.signIn(email, 'Password123!');
    expect(signedIn.status).toBe(200);
    const refresh = signedIn.json.backendTokens.refreshToken as string;

    const res = await start(person.id, {
      terminationType: typeId('Resigned'),
      terminationDate: day(-1),
    });
    expect(res.status).toBe(201);

    const after = await employee('musa.danjuma');
    expect(after.employment_status).toBe('resigned');
    expect(after.employment_end_date?.toISOString().slice(0, 10)).toBe(day(-1));
    const page = (
      await h.api('GET', `/api/offboarding/${res.data.id}`, { token })
    ).data;
    expect(page.leftAt).not.toBeNull();

    // The token they already hold stops working, refreshing fails, and
    // they can't sign in again.
    const mine = await h.api('GET', '/api/employees/employee-active', {
      token: signedIn.token,
    });
    expect(mine.status).toBe(401);
    const refreshed = await h.api('POST', '/api/auth/refresh', {
      headers: { authorization: `Refresh ${refresh}` },
    });
    expect(refreshed.status).toBe(401);
    expect((await h.signIn(email, 'Password123!')).status).not.toBe(200);

    // Once they've left it's part of their record.
    const cancel = await h.api(
      'POST',
      `/api/offboarding/${res.data.id}/cancel`,
      { token },
    );
    expect(cancel.status).toBe(400);
  });

  it('the nightly job lets people go the day after their last day, and only confirmed ones', async () => {
    const leaving = await employee('zainab.bello');
    const draft = await employee('ngozi.eze');
    const confirmed = await start(leaving.id, { terminationDate: day(2) });
    // Started but never confirmed (no checklist): nothing should happen.
    const pending = await start(draft.id, {
      terminationDate: day(2),
      checklistItemIds: undefined,
    });
    expect(pending.data.status).toBe('pending');

    // Time passes.
    await h.sql(
      `update termination_sessions set termination_date = $1 where id = any($2)`,
      [day(-1), [confirmed.data.id, pending.data.id]],
    );
    const service = h.get(OffboardingService);
    expect(await service.applyDueLeavers()).toBeGreaterThanOrEqual(1);
    expect((await employee('zainab.bello')).employment_status).toBe(
      'terminated',
    );
    expect((await employee('ngozi.eze')).employment_status).toBe('active');

    // Running again changes nothing.
    await h.sql(
      `update employees set employment_status = 'active' where id = $1`,
      [leaving.id],
    );
    await service.applyDueLeavers();
    expect((await employee('zainab.bello')).employment_status).toBe('active');
  });

  it('lets a rehired person be offboarded again', async () => {
    const res = await start((await employee('zainab.bello')).id);
    expect(res.status).toBe(201);
  });

  it('shares the default types but lets each company change only its own', async () => {
    const shared = config.types.find((t) => t.isGlobal)!;
    const edit = await h.api(
      'PATCH',
      `/api/offboarding-config/type/${shared.id}`,
      {
        token,
        body: { name: 'Renamed by one company' },
      },
    );
    expect(edit.status).toBe(400);
    expect(
      (
        await h.api('DELETE', `/api/offboarding-config/type/${shared.id}`, {
          token,
        })
      ).status,
    ).toBe(400);

    const own = await h.api('POST', '/api/offboarding-config/type', {
      token,
      body: { name: `Contract ended ${run}` },
    });
    expect(own.status).toBe(201);
    const ownId = own.data[0].id;
    expect(
      (
        await h.api('PATCH', `/api/offboarding-config/type/${ownId}`, {
          token: otherToken,
          body: { name: 'Taken over' },
        })
      ).status,
    ).toBe(404);
    expect(
      (
        await h.api('DELETE', `/api/offboarding-config/type/${ownId}`, {
          token: otherToken,
        })
      ).status,
    ).toBe(404);
    expect(
      (
        await h.api('DELETE', `/api/offboarding-config/type/${ownId}`, {
          token,
        })
      ).status,
    ).toBe(200);
  });

  it("lists only the company's own offboardings", async () => {
    const list = (await h.api('GET', '/api/offboarding', { token })).data;
    expect(list.length).toBeGreaterThanOrEqual(3);
    const [row] = await h.sql<{ n: number }>(
      `select count(*)::int n from termination_sessions where company_id = $1`,
      [companyId],
    );
    expect(list).toHaveLength(row.n);
  });
});
