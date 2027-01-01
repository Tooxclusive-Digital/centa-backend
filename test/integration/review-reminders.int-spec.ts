import { NotificationPlannerCron } from 'src/modules/notification/cron/notification-planner.cron';
import { NotificationDeliveryService } from 'src/modules/notification/notification-delivery.service';
import { NotificationEngineService } from 'src/modules/notification/notification-engine.service';
import { AnnouncementNotificationService } from 'src/modules/notification/services/announcement-notification.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import { startApp, type Harness } from './harness';

/*
 * When performance review reminders go out: before the deadline (how early
 * depends on how long the cycle is), on the day, then 1, 3 and 7 days late
 * and once a week after that.
 */
describe('Review reminders', () => {
  let h: Harness;
  let companyId: string;
  let cycleId: string;
  let selfReviewId: string;
  let sani: string;
  let chidi: string;

  beforeAll(async () => {
    h = await startApp();
    const run = h.unique();
    sani = `sani.yusuf@${run}.example.com`;
    chidi = `chidi.nwosu@${run}.example.com`;
    const hr = await h.registerCompany('hr_manager');
    companyId = hr.companyId;
    await addReferenceData(h, companyId);
    const token = (await h.signIn(hr.email, hr.password)).token!;
    await importDemoEmployees(h, token, run);

    // Only this test's cycle, so nothing else is due.
    await h.sql('delete from performance_cycles where company_id = $1', [
      companyId,
    ]);
    const [cycle] = await h.sql<{ id: string }>(
      `insert into performance_cycles (company_id, name, start_date, end_date, status)
       values ($1, 'Q4 2026', current_date - 1, current_date, 'active') returning id`,
      [companyId],
    );
    cycleId = cycle.id;
    const [template] = await h.sql<{ id: string }>(
      `insert into performance_review_templates (company_id, name)
       values ($1, 'Reminder test') returning id`,
      [companyId],
    );
    // Chidi manages Sani: one review each, both about Sani.
    const review = async (type: string, reviewer: string) => {
      const [row] = await h.sql<{ id: string }>(
        `insert into performance_assessments
           (company_id, cycle_id, template_id, reviewer_id, reviewee_id, type)
         select $1, $2, $3, u.id, e.id, $4
           from users u, employees e where u.email = $5 and e.email = $6
         returning id`,
        [companyId, cycleId, template.id, type, reviewer, sani],
      );
      return row.id;
    };
    selfReviewId = await review('self', sani);
    await review('manager', chidi);
  });
  afterAll(() => h?.stop());

  /** What the daily planner queues when a cycle of `length` days ends in `dueIn` days. */
  async function planned(dueIn: number, length: number) {
    await h.sql(
      `update performance_cycles
          set end_date = current_date + $2::int, start_date = current_date + $2::int - $3::int
        where id = $1`,
      [cycleId, dueIn, length],
    );
    const spy = jest
      .spyOn(h.get(NotificationEngineService), 'createAndEnqueue')
      .mockResolvedValue(undefined as never);
    try {
      await h.get(NotificationPlannerCron).planAssessmentReminders(companyId);
      return spy.mock.calls.map(([e]) => `${e.eventType} ${e.recipientEmail}`);
    } finally {
      spy.mockRestore();
    }
  }

  /** The days in `from`..`to` on which something is queued. */
  async function daysWithEmail(from: number, to: number, length: number) {
    const days: number[] = [];
    for (let d = from; d <= to; d++) {
      const queued = await planned(d, length);
      expect(queued.length).toBeLessThanOrEqual(1);
      if (queued.length) days.push(d);
    }
    return days;
  }

  it('reminds people before the deadline, earlier for longer cycles', async () => {
    expect(await daysWithEmail(0, 35, 91)).toEqual([0, 2, 7, 14, 30]);
    expect(await daysWithEmail(0, 35, 60)).toEqual([0, 2, 7, 14]);
    expect(await daysWithEmail(0, 20, 30)).toEqual([0, 2, 7]);
    expect(await daysWithEmail(0, 9, 10)).toEqual([0, 2]);
    expect(await planned(7, 91)).toEqual([`assessment_t7 ${sani}`]);
  });

  it('reminds people 1, 3 and 7 days late, then weekly', async () => {
    expect(await daysWithEmail(-30, -1, 91)).toEqual([
      -28, -21, -14, -7, -3, -1,
    ]);
  });

  it('turns to the manager once the self-review is in', async () => {
    const setStatus = (status: string) =>
      h.sql('update performance_assessments set status = $2 where id = $1', [
        selfReviewId,
        status,
      ]);
    await setStatus('submitted');
    try {
      expect(await planned(7, 91)).toEqual([`assessment_t7 ${chidi}`]);
      expect(await planned(-3, 91)).toEqual([`assessment_overdue ${chidi}`]);
      expect(await planned(-4, 91)).toEqual([]);
    } finally {
      await setStatus('not_started');
    }
  });

  it('really sends the 30-day reminder', async () => {
    const send = jest
      .spyOn(
        AnnouncementNotificationService.prototype,
        'sendAssessmentReminder',
      )
      .mockResolvedValue(undefined);
    try {
      const [event] = await h.sql<{ id: string }>(
        `insert into notification_events
           (company_id, channel, event_type, entity_type, recipient_email, dedupe_key, status, payload)
         values ($1, 'email', 'assessment_t30', 'cycle', $2, $3, 'queued', '{}') returning id`,
        [companyId, sani, `test:${h.unique()}`],
      );
      await h.get(NotificationDeliveryService).deliver(event.id);
      expect(send).toHaveBeenCalledTimes(1);
    } finally {
      send.mockRestore();
    }
  });
});
