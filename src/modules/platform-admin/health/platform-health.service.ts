import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { sql } from 'drizzle-orm';
import { JOBS, JobInfo, JobKey } from 'src/common/jobs/job-catalogue';
import { JobRunsService } from 'src/common/jobs/job-runs.service';
import { JobRunRow, JobState, jobState } from 'src/common/jobs/job-state';
import { isLiveServer } from 'src/common/jobs/run-jobs';
import { TrackJob } from 'src/common/jobs/track-job';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { healthCheckResults, HealthItem } from '../schema';
import { HEALTH_CHECKS, HealthCheck, HealthGroup } from './health-checks';

export type HealthCheckView = {
  key: string;
  group: HealthGroup;
  title: string;
  means: string;
  todo: string;
  /** waiting: not run yet. failed: the check itself couldn't run. */
  status: 'ok' | 'found' | 'failed' | 'waiting';
  count: number;
  items: HealthItem[];
  error: string | null;
  foundSince: Date | null;
  checkedAt: Date | null;
};

export type HealthJobView = {
  key: string;
  label: string;
  does: string;
  every: string;
  state: JobState;
  lastRunAt: Date | null;
  lastOkAt: Date | null;
  lastDurationMs: number | null;
  lastError: string | null;
  lastErrorAt: Date | null;
};

export type HealthView = {
  checkedAt: Date | null;
  checks: HealthCheckView[];
  jobs: HealthJobView[];
};

type Found = {
  check: HealthCheck;
  /** Null when the check itself couldn't run. */
  items: HealthItem[] | null;
  count: number;
  error: string | null;
};

/** Kept for the page; the count says how many there are in all. */
const ITEMS_KEPT = 50;
const CHECK_TIMEOUT = '20s';

/**
 * Watches CentaHR itself: checks the data for things that should never be
 * there, and that every scheduled job is running. It only ever reads what it
 * checks; putting something right is a person's decision.
 */
@Injectable()
export class PlatformHealthService {
  private readonly logger = new Logger(PlatformHealthService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly jobRuns: JobRunsService,
  ) {}

  // Clear of the small hours, when most of the daily jobs run.
  @Cron('20 5,11,17,23 * * *')
  @TrackJob('health-checks')
  async runScheduled() {
    if (isLiveServer()) await this.runChecks();
  }

  /** Runs every check and saves what it found. */
  async runChecks(now = new Date()) {
    // One at a time: nobody is waiting on this, and the database is shared
    // with every company.
    for (const check of HEALTH_CHECKS) {
      await this.save(await this.runCheck(check), now);
    }
  }

  async view(now = new Date()): Promise<HealthView> {
    const [rows, jobs] = await Promise.all([
      this.db.select().from(healthCheckResults).execute(),
      this.jobs(now),
    ]);
    const byCheck = new Map(rows.map((r) => [r.check, r]));

    const checks = HEALTH_CHECKS.map((c): HealthCheckView => {
      const row = byCheck.get(c.key);
      return {
        key: c.key,
        group: c.group,
        title: c.title,
        means: c.means,
        todo: c.todo,
        status: row?.status ?? 'waiting',
        count: row?.foundCount ?? 0,
        items: row?.items ?? [],
        error: row?.error ?? null,
        foundSince: row?.foundSince ?? null,
        checkedAt: row?.checkedAt ?? null,
      };
    });

    // The oldest, so "checked at" is true of every check on the page.
    const times = checks.flatMap((c) => (c.checkedAt ? [+c.checkedAt] : []));
    return {
      checkedAt: times.length ? new Date(Math.min(...times)) : null,
      checks,
      jobs,
    };
  }

  private async runCheck(check: HealthCheck): Promise<Found> {
    try {
      const { rows } = await this.db.transaction(
        async (tx) => {
          await tx.execute(
            sql.raw(`SET LOCAL statement_timeout = '${CHECK_TIMEOUT}'`),
          );
          return tx.execute<Record<string, any>>(sql`
            WITH found AS (${check.query})
            SELECT f.ref, f.company_id, c.name AS company, f.label,
                   f.since::timestamptz AS since,
                   (count(*) OVER ())::int AS total
            FROM found f
            LEFT JOIN companies c ON c.id = f.company_id
            -- Demo companies (seed-demo-companies.ts) are made up.
            WHERE COALESCE(c.reg_no, '') NOT LIKE 'SEED-%'
            ORDER BY since DESC NULLS LAST, f.ref
            LIMIT ${ITEMS_KEPT}
          `);
        },
        // The database itself refuses if a check ever tries to write.
        { accessMode: 'read only' },
      );
      return {
        check,
        count: Number(rows[0]?.total ?? 0),
        error: null,
        items: rows.map((r) => ({
          ref: String(r.ref),
          companyId: r.company_id ?? null,
          company: r.company ?? null,
          label: String(r.label),
          since: r.since ? new Date(r.since).toISOString() : null,
        })),
      };
    } catch (err: any) {
      const error = String(err?.cause?.message ?? err?.message ?? err);
      this.logger.error(`Health check ${check.key} couldn't run: ${error}`);
      return { check, items: null, count: 0, error: error.slice(0, 300) };
    }
  }

  private async save(f: Found, now: Date) {
    const status = f.items === null ? 'failed' : f.count ? 'found' : 'ok';
    const values = {
      status,
      foundCount: f.count,
      items: f.items ?? [],
      error: f.error,
      checkedAt: now,
    } as const;
    await this.db
      .insert(healthCheckResults)
      .values({
        check: f.check.key,
        ...values,
        foundSince: status === 'found' ? now : null,
      })
      .onConflictDoUpdate({
        target: healthCheckResults.check,
        set: {
          ...values,
          // A check that couldn't run says nothing about what it found
          // before, so that's left as it was.
          foundSince:
            status === 'ok'
              ? null
              : status === 'found'
                ? sql`COALESCE(${healthCheckResults.foundSince}, ${now.toISOString()}::timestamptz)`
                : sql`${healthCheckResults.foundSince}`,
        },
      })
      .execute();
  }

  private async jobs(now: Date): Promise<HealthJobView[]> {
    const runs = await this.jobRuns.list();
    const byJob = new Map<string, JobRunRow>(runs.map((r) => [r.job, r]));
    const trackedSince = runs.length
      ? new Date(Math.min(...runs.map((r) => +r.firstRunAt)))
      : null;

    return (Object.entries(JOBS) as [JobKey, JobInfo][]).map(([key, info]) => {
      const run = byJob.get(key);
      return {
        key,
        label: info.label,
        does: info.does,
        every: info.every,
        state: jobState(info, run, trackedSince, now),
        lastRunAt: run?.lastRunAt ?? null,
        lastOkAt: run?.lastOkAt ?? null,
        lastDurationMs: run?.lastDurationMs ?? null,
        lastError: run?.lastError ?? null,
        lastErrorAt: run?.lastErrorAt ?? null,
      };
    });
  }
}
