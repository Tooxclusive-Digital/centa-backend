import * as bcrypt from 'bcryptjs';

import { NotificationPlannerCron } from 'src/modules/notification/cron/notification-planner.cron';
import { NotificationEngineService } from 'src/modules/notification/notification-engine.service';
import { GoalNotificationService } from 'src/modules/notification/services/goal-notification.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Goal emails: nobody is told about a goal they set themselves, and a new
 * goal gets no reminders in its first three days.
 *
 * In the demo company Chidi manages Sani; Ifeoma is an HR manager.
 */
describe('Goal emails', () => {
  let h: Harness;
  let run: string;
  let companyId: string;
  let cycleId: string;
  const ids: Record<string, string> = {};
  const tokens: Record<string, string> = {};
  const emailOf = (name: string) => `${name}@${run}.example.com`;
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

  async function signInAs(name: string) {
    await h.sql('update users set password = $1 where email = $2', [
      await bcrypt.hash('Password123!', 10),
      emailOf(name),
    ]);
    const session = await h.signIn(emailOf(name), 'Password123!');
    expect(session.status).toBe(200);
    return session.token!;
  }

  /** Goals in a cycle take the cycle's dates; tests set due_date directly. */
  async function createGoal(by: string, forName: string) {
    const res = await h.api('POST', '/api/performance-goals', {
      token: tokens[by],
      body: {
        title: `Goal ${h.unique()}`,
        status: 'active',
        cycleId,
        employeeId: ids[forName],
      },
    });
    expect(res.status).toBeLessThan(300);
    return (res.json.data as { id: string }[])[0].id;
  }

  /** Goal IDs the daily planner would remind about today. */
  async function remindedGoalIds() {
    const engine = h.get(NotificationEngineService);
    const spy = jest
      .spyOn(engine, 'createAndEnqueue')
      .mockResolvedValue(undefined as never);
    try {
      const planner = h.get(NotificationPlannerCron) as unknown as {
        planGoalReminders(companyId: string): Promise<void>;
      };
      await planner.planGoalReminders(companyId);
      return spy.mock.calls.map(([event]) => event.entityId);
    } finally {
      spy.mockRestore();
    }
  }

  beforeAll(async () => {
    h = await startApp();
    run = h.unique();
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    await addReferenceData(h, companyId);
    const hrToken = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, hrToken, run);

    for (const name of ['chidi.nwosu', 'sani.yusuf', 'ifeoma.nnaji']) {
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
      [companyId],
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

  describe('new goal email', () => {
    let spy: jest.SpyInstance;
    beforeEach(() => {
      spy = jest
        .spyOn(h.get(GoalNotificationService), 'sendGoalAssignment')
        .mockResolvedValue(undefined);
    });
    afterEach(() => spy.mockRestore());

    it('tells the person when someone else gives them a goal', async () => {
      await createGoal('chidi.nwosu', 'sani.yusuf');
      expect(spy).toHaveBeenCalledTimes(1);
      expect(spy.mock.calls[0][0].toEmail).toBe(emailOf('sani.yusuf'));
    });

    it('sends nothing when someone sets a goal for themselves', async () => {
      await createGoal('ifeoma.nnaji', 'ifeoma.nnaji');
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('due-date reminders', () => {
    it('waits three days after a goal is set before reminding', async () => {
      const goalId = await createGoal('chidi.nwosu', 'sani.yusuf');
      // Due in 7 days: the "deadline approaching" reminder is due today.
      await h.sql(
        `update performance_goals set due_date = current_date + 7 where id = $1`,
        [goalId],
      );
      expect(await remindedGoalIds()).not.toContain(goalId);

      await h.sql(
        `update performance_goals set assigned_at = now() - interval '2 days' where id = $1`,
        [goalId],
      );
      expect(await remindedGoalIds()).not.toContain(goalId);

      await h.sql(
        `update performance_goals set assigned_at = now() - interval '3 days' where id = $1`,
        [goalId],
      );
      expect(await remindedGoalIds()).toContain(goalId);
    });

    it('holds back overdue reminders for a goal set in the last three days', async () => {
      const goalId = await createGoal('chidi.nwosu', 'sani.yusuf');
      // Three days overdue is an overdue-reminder day.
      await h.sql(
        `update performance_goals set due_date = current_date - 3 where id = $1`,
        [goalId],
      );
      expect(await remindedGoalIds()).not.toContain(goalId);

      await h.sql(
        `update performance_goals set assigned_at = now() - interval '10 days' where id = $1`,
        [goalId],
      );
      expect(await remindedGoalIds()).toContain(goalId);
    });
  });
});
