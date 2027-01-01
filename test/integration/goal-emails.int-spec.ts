import * as bcrypt from 'bcryptjs';
import { Queue } from 'bullmq';

import { NotificationPlannerCron } from 'src/modules/notification/cron/notification-planner.cron';
import { NotificationEngineService } from 'src/modules/notification/notification-engine.service';
import { GoalNotificationService } from 'src/modules/notification/services/goal-notification.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * Goal emails: nobody is told about a goal they set themselves, a new goal
 * gets no reminders in its first three days, and an email that can't be
 * sent never stops the goal being created (emails go through the queue
 * once the goal is saved).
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
  async function createGoal(
    by: string,
    forName: string,
    title = `Goal ${h.unique()}`,
  ) {
    const res = await h.api('POST', '/api/performance-goals', {
      token: tokens[by],
      body: {
        title,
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

  /** Goal emails queued while `act` runs: job name and recipient. */
  async function goalEmailsQueuedDuring(act: () => Promise<unknown>) {
    const add = jest.spyOn(Queue.prototype, 'add');
    try {
      await act();
      return add.mock.calls
        .filter(([name]) => String(name).startsWith('sendGoal'))
        .map(([name, data]) => ({
          name,
          to: (data as { toEmail?: string }).toEmail,
        }));
    } finally {
      add.mockRestore();
    }
  }

  /** The goal is in the database. */
  async function saved(goalId: string) {
    const rows = await h.sql('select id from performance_goals where id = $1', [
      goalId,
    ]);
    return rows.length === 1;
  }

  describe('new goal email', () => {
    it('emails the person when someone else gives them a goal', async () => {
      const title = `Goal ${h.unique()}`;
      const queued = await goalEmailsQueuedDuring(() =>
        createGoal('chidi.nwosu', 'sani.yusuf', title),
      );
      expect(queued).toEqual([
        { name: 'sendGoalAssignment', to: emailOf('sani.yusuf') },
      ]);
      const sent = await h.emailsTo(
        emailOf('sani.yusuf'),
        new RegExp(`^New Goal Assigned: ${title}$`),
      );
      expect(sent).toHaveLength(1);
    });

    it('sends nothing when someone sets a goal for themselves', async () => {
      const queued = await goalEmailsQueuedDuring(() =>
        createGoal('ifeoma.nnaji', 'ifeoma.nnaji'),
      );
      expect(queued).toEqual([]);
    });

    it('keeps the goal when the email service is down', async () => {
      const send = jest
        .spyOn(GoalNotificationService.prototype, 'sendGoalAssignment')
        .mockRejectedValue(new Error('Resend is down'));
      try {
        const goalId = await createGoal('chidi.nwosu', 'sani.yusuf');
        expect(await saved(goalId)).toBe(true);
      } finally {
        send.mockRestore();
      }
    });

    it('keeps the goal when the email queue is down', async () => {
      const add = jest
        .spyOn(Queue.prototype, 'add')
        .mockRejectedValue(new Error('Redis is down'));
      try {
        const goalId = await createGoal('chidi.nwosu', 'sani.yusuf');
        expect(await saved(goalId)).toBe(true);
      } finally {
        add.mockRestore();
      }
    });
  });

  describe('approval request email', () => {
    it('emails the manager when someone sets a goal that needs approval', async () => {
      const title = `Goal ${h.unique()}`;
      const queued = await goalEmailsQueuedDuring(() =>
        createGoal('sani.yusuf', 'sani.yusuf', title),
      );
      expect(queued).toEqual([
        { name: 'sendGoalApprovalRequest', to: emailOf('chidi.nwosu') },
      ]);
      const sent = await h.emailsTo(
        emailOf('chidi.nwosu'),
        new RegExp(`^Goal approval required: ${title}$`),
      );
      expect(sent).toHaveLength(1);
    });

    it('keeps the goal when the email service is down', async () => {
      const send = jest
        .spyOn(GoalNotificationService.prototype, 'sendGoalApprovalRequest')
        .mockRejectedValue(new Error('Resend is down'));
      try {
        const goalId = await createGoal('sani.yusuf', 'sani.yusuf');
        expect(await saved(goalId)).toBe(true);
      } finally {
        send.mockRestore();
      }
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

    // The email service refuses an email with no subject line.
    it('sends overdue reminders, with a subject', async () => {
      const goalId = await createGoal('chidi.nwosu', 'sani.yusuf');
      await h.sql(
        `update performance_goals
         set due_date = current_date - 3, assigned_at = now() - interval '10 days'
         where id = $1`,
        [goalId],
      );
      const planner = h.get(NotificationPlannerCron) as unknown as {
        planGoalReminders(companyId: string): Promise<void>;
      };
      await planner.planGoalReminders(companyId);
      const sent = await h.emailsTo(
        emailOf('sani.yusuf'),
        /^Overdue: goal update required$/,
      );
      expect(sent).toHaveLength(1);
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
