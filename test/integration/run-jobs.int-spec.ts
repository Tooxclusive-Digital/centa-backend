import { SchedulerRegistry } from '@nestjs/schedule';

import { jobsEnabled, useSwitchableWorkers } from 'src/common/jobs/run-jobs';
import { CalendarSyncProcessor } from 'src/modules/integrations/calendar/calendar-sync.processor';
import { EmailQueueProcessor } from 'src/modules/notification/services/email-queue.processor';

import type { Harness } from './harness';

/*
 * RUN_JOBS=false, for a development backend pointing at shared services:
 * no crons or intervals, and queue workers that never start. (Every other
 * suite runs with jobs on: their queued emails get sent.)
 */
describe('RUN_JOBS=false', () => {
  let h: Harness;

  beforeAll(async () => {
    // Before the app module loads: the scheduler switch is read then, as
    // it is when the real server reads .env.
    process.env.RUN_JOBS = 'false';
    useSwitchableWorkers();
    const { startApp } = await import('./harness');
    h = await startApp();
  });
  afterAll(async () => {
    await h?.stop();
    delete process.env.RUN_JOBS;
  });

  it('reads the switch', () => {
    expect(jobsEnabled({ RUN_JOBS: 'false' })).toBe(false);
    expect(jobsEnabled({ RUN_JOBS: 'FALSE ' })).toBe(false);
    expect(jobsEnabled({})).toBe(true);
    expect(jobsEnabled({ RUN_JOBS: 'true' })).toBe(true);
  });

  it('leaves out the scheduler, so no cron runs', () => {
    expect(() => h.get(SchedulerRegistry)).toThrow();
  });

  it('creates the queue workers without starting them', () => {
    const email = h.get(EmailQueueProcessor).worker;
    const calendar = h.get(CalendarSyncProcessor).worker;
    expect(email.isRunning()).toBe(false);
    expect(calendar.isRunning()).toBe(false);
  });
});
