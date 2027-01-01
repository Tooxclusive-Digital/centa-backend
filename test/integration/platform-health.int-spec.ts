import { Logger } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Logger as PinoLogger } from 'nestjs-pino';

import { JobRunsService } from 'src/common/jobs/job-runs.service';
import { JobRun, setJobRecorder, TrackJob } from 'src/common/jobs/track-job';
import { HEALTH_CHECKS } from 'src/modules/platform-admin/health/health-checks';
import {
  HealthView,
  PlatformHealthService,
} from 'src/modules/platform-admin/health/platform-health.service';

import { addReferenceData, importDemoEmployees } from './fixtures';
import type { Harness } from './harness';
import { startApp } from './harness';

/*
 * CentaHR's own health: checks that look for things that should never be in
 * the data, and how each scheduled job last went. Platform admins see what
 * was found; Centa Control is told how many.
 */
describe('platform health', () => {
  let h: Harness;
  let health: PlatformHealthService;
  let companyId: string;
  let ownerId: string;
  let employee: { id: string; employee_number: string; first_name: string };
  let admin: string;

  /** What the checks found at this company. Other suites share the database. */
  const foundHere = (view: HealthView) =>
    Object.fromEntries(
      view.checks.flatMap((c) => {
        const items = c.items.filter((i) => i.companyId === companyId);
        return items.length ? [[c.key, items.map((i) => i.label)]] : [];
      }),
    );

  beforeAll(async () => {
    h = await startApp();
    health = h.get(PlatformHealthService);
    const owner = await h.registerCompany('super_admin');
    companyId = owner.companyId;
    ownerId = owner.userId;
    await addReferenceData(h, companyId);
    const { token } = await h.signIn(owner.email, owner.password);
    await importDemoEmployees(h, token!, `health-${Date.now()}`);
    // Checks give new things a while to settle.
    await h.sql(
      `update companies set created_at = now() - interval '3 days' where id = $1`,
      [companyId],
    );
    [employee] = await h.sql<typeof employee>(
      `select id, employee_number, first_name from employees
       where company_id = $1 order by employee_number limit 1`,
      [companyId],
    );

    const email = `health-${Date.now()}@centahr.test`;
    await h.sql(
      `insert into platform_admins (email, password, first_name, last_name)
       values ($1, $2, 'Ada', 'Platform')`,
      [email, await bcrypt.hash('Platform123!', 6)],
    );
    const res = await h.api('POST', '/api/platform/auth/login', {
      body: { email, password: 'Platform123!' },
    });
    admin = res.json.accessToken;
  });
  afterAll(() => h?.stop());

  it('runs every check, and finds nothing wrong with a new company', async () => {
    await health.runChecks();
    const view = await health.view();
    expect(view.checks).toHaveLength(HEALTH_CHECKS.length);
    expect(
      view.checks.filter((c) => !['ok', 'found'].includes(c.status)),
    ).toEqual([]);
    expect(foundHere(view)).toEqual({});
  });

  it('finds faults, and names nobody', async () => {
    const [workflow] = await h.sql<{ id: string }>(
      `insert into approval_workflows (name, company_id, entity_id, entity_date)
       values ('Payroll', $1, gen_random_uuid(), '2026-11-30') returning id`,
      [companyId],
    );
    await h.sql(
      `insert into payroll (payroll_run_id, employee_id, company_id, basic,
         housing, transport, gross_salary, pension_contribution,
         employer_pension_contribution, paye_tax, custom_deductions,
         total_deductions, taxable_income, net_salary, payroll_date,
         payroll_month, approval_status, requested_by, workflow_id,
         created_at, updated_at)
       values (gen_random_uuid(), $1, $2, 1, 1, 1, 3, 0, 0, 0, 0, 8, 0, -5,
         '2026-11-30',
         '2026-11', 'completed', $3, $4, now() - interval '2 hours',
         now() - interval '2 hours')`,
      [employee.id, companyId, ownerId, workflow.id],
    );
    await h.sql(
      `insert into notification_events (company_id, channel, event_type,
         entity_type, entity_id, recipient_email, dedupe_key, status, error)
       values ($1, 'email', 'goal_overdue', 'goal', gen_random_uuid(),
         'someone@example.test', gen_random_uuid()::text, 'failed', 'refused')`,
      [companyId],
    );
    await h.sql(
      `update company_subscriptions
       set status = 'active', current_period_end = now() - interval '5 days'
       where company_id = $1`,
      [companyId],
    );

    await health.runChecks();
    const view = await health.view();
    const found = foundHere(view);
    expect(Object.keys(found).sort()).toEqual([
      'notification-not-sent',
      'pay-below-zero',
      'pay-no-payslip',
      'pay-year-to-date',
      'plan-past-end',
    ]);
    expect(found['pay-no-payslip']).toEqual([
      `Employee ${employee.employee_number}, 30 Nov 2026`,
    ]);
    expect(JSON.stringify(found)).not.toContain(employee.first_name);
    expect(JSON.stringify(found)).not.toContain('someone@example.test');
  });

  it('finds a connection that stopped working, unless it is held back', async () => {
    const before = process.env.INTEGRATIONS_COMING_SOON;
    await h.sql(
      `insert into integration_connections (company_id, provider, account_id,
         access_token_enc, status, last_error, last_error_at, connected_at)
       select $1, p, 'x', 'x', 'active', 'refused', now(),
              now() - interval '3 days'
       from unnest(array['google_calendar', 'slack']) p`,
      [companyId],
    );
    const failing = async (comingSoon: string) => {
      process.env.INTEGRATIONS_COMING_SOON = comingSoon;
      await health.runChecks();
      return foundHere(await health.view())['connection-failing'].sort();
    };
    try {
      expect(await failing('google_calendar,microsoft_calendar')).toEqual([
        'Slack: refused',
      ]);
      expect(await failing('none')).toEqual([
        'Google Calendar: refused',
        'Slack: refused',
      ]);
    } finally {
      if (before === undefined) delete process.env.INTEGRATIONS_COMING_SOON;
      else process.env.INTEGRATIONS_COMING_SOON = before;
    }
  });

  it('remembers when it first found something', async () => {
    const since = async () =>
      (await health.view()).checks.find((c) => c.key === 'pay-below-zero')!
        .foundSince;
    const first = await since();
    await health.runChecks(new Date(Date.now() + 6 * 3_600_000));
    expect(await since()).toEqual(first);
  });

  it('shows platform admins, and nobody else', async () => {
    expect((await h.api('GET', '/api/platform/health')).status).toBe(401);
    const res = await h.api('GET', '/api/platform/health', { token: admin });
    expect(res.status).toBe(200);
    expect(res.data.checks).toHaveLength(HEALTH_CHECKS.length);
    expect(res.data.jobs.map((j: any) => j.key)).toContain('billing');
  });

  it('leaves demo companies out', async () => {
    await h.sql(`update companies set reg_no = 'SEED-test' where id = $1`, [
      companyId,
    ]);
    await health.runChecks();
    expect(foundHere(await health.view())).toEqual({});
  });

  it('keeps one row per job, with its last error and how many in a row', async () => {
    const runs = h.get(JobRunsService);
    const finish = (error: string | null) =>
      runs.record({
        job: 'billing',
        finishedAt: new Date(),
        durationMs: 12,
        error,
      });
    const row = async () =>
      (await runs.list()).filter((r) => r.job === 'billing');

    await h.sql(`delete from scheduled_job_runs where job = 'billing'`);
    await finish('first');
    await finish('second');
    expect(await row()).toMatchObject([
      {
        lastStatus: 'error',
        lastError: 'second',
        errorsInARow: 2,
        lastOkAt: null,
      },
    ]);
    await finish(null);
    expect(await row()).toMatchObject([
      { lastStatus: 'ok', lastError: 'second', errorsInARow: 0 },
    ]);
  });

  it('takes an error a job only logged as that job going wrong', async () => {
    class Jobs {
      private readonly logger = new Logger('Jobs');
      // How most of them go: one company fails, the rest carry on.
      @TrackJob('reviews')
      async run() {
        this.logger.error('One company failed: timed out', new Error().stack);
      }
    }
    // As the live server does (main.ts).
    Logger.overrideLogger(h.get(PinoLogger));
    const seen: JobRun[] = [];
    setJobRecorder(async (run) => void seen.push(run));
    try {
      await new Jobs().run();
    } finally {
      setJobRecorder(null);
    }
    expect(seen).toMatchObject([
      { job: 'reviews', error: 'One company failed: timed out' },
    ]);
  });
});
