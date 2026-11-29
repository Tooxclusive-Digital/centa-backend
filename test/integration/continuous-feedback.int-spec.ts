import * as bcrypt from 'bcryptjs';

import { ContinuousFeedbackService } from 'src/modules/performance/feedback/continuous-feedback.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Continuous feedback: a quick message to a colleague, usually about a
 * task, at any time; asking colleagues for it; and a nudge to a manager when
 * someone finishes a task. The company's feedback rules still apply.
 *
 * In the demo company Chidi manages Sani and Musa (all at Apapa) and
 * reports to Ngozi; Zainab runs Finance; Kemi works for her at Ikeja; Ifeoma
 * is an HR manager.
 */
describe('continuous feedback', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let taskId: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

  type Feedback = {
    id: string;
    body: string;
    kind: string;
    senderName: string | null;
    mine: boolean;
  };
  type Request = {
    id: string;
    status: string;
    responderId: string;
    subjectName: string;
    goalTitle: string;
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

  const give = (name: string, body: Record<string, unknown>) =>
    h.api('POST', '/api/feedback/quick', { token: tokens[name], body });

  const onTask = async (name: string) => {
    const res = await h.api('GET', `/api/feedback/task/${taskId}`, {
      token: tokens[name],
    });
    expect(res.status).toBe(200);
    return res.json.data as {
      feedback: Feedback[];
      requestsForMe: Request[];
      myRequests: Request[];
    };
  };

  // What the bell and push would say to each person (both are stubbed).
  const told: { employeeId: string; body: string }[] = [];
  const pushesTo = (name: string) =>
    Promise.resolve(
      told.filter((t) => t.employeeId === ids[name]).map((t) => t.body),
    );

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    jest
      .spyOn(
        h.get(ContinuousFeedbackService) as unknown as {
          tell: (...args: unknown[]) => Promise<void>;
        },
        'tell',
      )
      .mockImplementation((_company, employeeId, message) => {
        told.push({
          employeeId: employeeId as string,
          body: (message as { body: string }).body,
        });
        return Promise.resolve();
      });
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    await addReferenceData(h, hr.companyId);
    const hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);

    for (const name of [
      'chidi.nwosu',
      'sani.yusuf',
      'musa.danjuma',
      'ngozi.eze',
      'zainab.bello',
      'kemi.adeyemi',
      'ifeoma.nnaji',
    ]) {
      const [row] = await h.sql<{ id: string }>(
        'select id from employees where email = $1',
        [emailOf(name)],
      );
      ids[name] = row.id;
      tokens[name] = await signInAs(name);
    }

    const cycle = await h.api('POST', '/api/performance-cycle', {
      token: hrToken,
      body: { name: 'This quarter', startDate: day(-30), endDate: day(60) },
    });
    expect(cycle.status).toBeLessThan(300);

    const task = await h.api('POST', '/api/performance-goals', {
      token: tokens['chidi.nwosu'],
      body: {
        title: 'Deliveries on time',
        status: 'active',
        cycleId: cycle.json.data.id,
        employeeId: ids['sani.yusuf'],
      },
    });
    expect(task.status).toBeLessThan(300);
    taskId = task.json.data[0].id;
  });
  afterAll(() => h?.stop());

  it("lets a manager praise their report's task, and tells the report", async () => {
    const res = await give('chidi.nwosu', {
      recipientId: ids['sani.yusuf'],
      goalId: taskId,
      body: 'Great week on the Lekki route.',
      kind: 'praise',
    });
    expect(res.status).toBe(201);
    expect(res.json.data.type).toBe('manager_to_employee');

    expect(await pushesTo('sani.yusuf')).toContain(
      'Chidi gave you feedback on “Deliveries on time”.',
    );
  });

  it('shows it to the report, their manager and HR, not further up', async () => {
    const forSani = await onTask('sani.yusuf');
    expect(forSani.feedback).toEqual([
      expect.objectContaining({
        body: 'Great week on the Lekki route.',
        senderName: 'Chidi Nwosu',
        mine: false,
      }),
    ]);
    expect((await onTask('chidi.nwosu')).feedback[0]?.mine).toBe(true);
    expect((await onTask('ifeoma.nnaji')).feedback).toHaveLength(1);
    expect((await onTask('ngozi.eze')).feedback).toHaveLength(0);
    expect((await onTask('zainab.bello')).feedback).toHaveLength(0);

    // It's in the feedback list too, with its kind and task.
    const list = await h.api(
      'GET',
      `/api/feedback/employee/${ids['sani.yusuf']}`,
      { token: tokens['sani.yusuf'] },
    );
    expect(list.json.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          kind: 'praise',
          goalTitle: 'Deliveries on time',
        }),
      ]),
    );
  });

  it('follows the company rules', async () => {
    // Kemi is at Ikeja; employees give peer feedback in their own office.
    const far = await give('kemi.adeyemi', {
      recipientId: ids['sani.yusuf'],
      body: 'Thanks for the handover',
    });
    expect(far.status).toBe(400);
    expect(far.json.error.message).toMatch(/in your office/);

    const near = await give('musa.danjuma', {
      recipientId: ids['sani.yusuf'],
      goalId: taskId,
      body: 'Thanks for covering my shift',
    });
    expect(near.status).toBe(201);
    expect(near.json.data.type).toBe('peer');

    // A company that has switched manager feedback off.
    await h.sql(
      `update performance_feedback_rules set enabled = false
        where company_id = $1 and "group" = 'manager' and type = 'manager_to_employee'`,
      [companyId],
    );
    const off = await give('chidi.nwosu', {
      recipientId: ids['sani.yusuf'],
      body: 'One more thing',
    });
    expect(off.status).toBe(403);
    await h.sql(
      `update performance_feedback_rules set enabled = true
        where company_id = $1 and "group" = 'manager' and type = 'manager_to_employee'`,
      [companyId],
    );

    const self = await give('sani.yusuf', {
      recipientId: ids['sani.yusuf'],
      body: 'Me',
    });
    expect(self.status).toBe(400);
  });

  it('keeps private feedback between the two of them (and HR)', async () => {
    const res = await give('chidi.nwosu', {
      recipientId: ids['sani.yusuf'],
      goalId: taskId,
      body: 'Watch the fuel log.',
      kind: 'improve',
      shareScope: 'private',
    });
    expect(res.status).toBe(201);
    const id = res.json.data.id as string;

    // The writer can read it back, though they aren't a viewer.
    const own = await h.api('GET', `/api/feedback/${id}`, {
      token: tokens['chidi.nwosu'],
    });
    expect(own.json.data.body).toBe('Watch the fuel log.');

    const bodies = (feedback: Feedback[]) => feedback.map((f) => f.body);
    expect(bodies((await onTask('sani.yusuf')).feedback)).toContain(
      'Watch the fuel log.',
    );
    expect(bodies((await onTask('ifeoma.nnaji')).feedback)).toContain(
      'Watch the fuel log.',
    );
  });

  it('asks colleagues for feedback on a task, once each', async () => {
    const ask = () =>
      h.api('POST', '/api/feedback/requests', {
        token: tokens['sani.yusuf'],
        body: {
          goalId: taskId,
          responderIds: [ids['musa.danjuma'], ids['zainab.bello']],
          message: 'How did the new route work for you?',
        },
      });
    const first = await ask();
    expect(first.status).toBe(201);
    expect(first.json.data).toHaveLength(2);
    expect((await ask()).json.data).toHaveLength(0);

    expect(await pushesTo('musa.danjuma')).toContain(
      'Sani asked for your feedback on “Deliveries on time”.',
    );

    // Only about your own work.
    const notMine = await h.api('POST', '/api/feedback/requests', {
      token: tokens['musa.danjuma'],
      body: { goalId: taskId, responderIds: [ids['chidi.nwosu']] },
    });
    expect(notMine.status).toBe(400);

    const tooMany = await h.api('POST', '/api/feedback/requests', {
      token: tokens['sani.yusuf'],
      body: {
        goalId: taskId,
        responderIds: [
          ids['musa.danjuma'],
          ids['zainab.bello'],
          ids['kemi.adeyemi'],
          ids['ngozi.eze'],
        ],
      },
    });
    expect(tooMany.status).toBe(400);
  });

  it('lets the people asked answer or decline', async () => {
    const inbox = await h.api('GET', '/api/feedback/requests', {
      token: tokens['musa.danjuma'],
    });
    const request = (inbox.json.data.inbox as Request[])[0];
    expect(request).toMatchObject({
      subjectName: 'Sani Yusuf',
      goalTitle: 'Deliveries on time',
    });
    expect((await onTask('musa.danjuma')).requestsForMe).toHaveLength(1);

    const answer = await give('musa.danjuma', {
      requestId: request.id,
      body: 'Saved me an hour a day.',
    });
    expect(answer.status).toBe(201);
    const again = await give('musa.danjuma', {
      requestId: request.id,
      body: 'Twice',
    });
    expect(again.status).toBe(400);

    const zainabs = (
      await h.api('GET', '/api/feedback/requests', {
        token: tokens['zainab.bello'],
      })
    ).json.data.inbox as Request[];
    const declined = await h.api(
      'POST',
      `/api/feedback/requests/${zainabs[0].id}/decline`,
      { token: tokens['zainab.bello'] },
    );
    expect(declined.status).toBe(201);

    const mine = (await onTask('sani.yusuf')).myRequests;
    expect(mine.map((r) => r.status).sort()).toEqual(['declined', 'given']);
  });

  it("nudges the manager to give feedback when the task's finished", async () => {
    const done = await h.api(
      'POST',
      `/api/performance-goals/${taskId}/progress`,
      { token: tokens['sani.yusuf'], body: { progress: 100 } },
    );
    expect(done.status).toBe(201);
    expect(await pushesTo('chidi.nwosu')).toContain(
      'Sani finished “Deliveries on time”. Give them feedback?',
    );
  });
});
