import type { scheduledJobRuns } from 'src/modules/platform-admin/schema/platform-health.schema';
import type { JobInfo } from './job-catalogue';

export type JobRunRow = typeof scheduledJobRuns.$inferSelect;

/**
 * ok; late: hasn't finished when it should have; error: its last run had
 * one; waiting: no run recorded yet, and none due.
 */
export type JobState = 'ok' | 'late' | 'error' | 'waiting';

const MINUTE = 60_000;
const DAY_MINUTES = 24 * 60;

/**
 * How a job is doing now. `trackedSince` is when any job was first
 * recorded: one that has never run is only late once it has had its chance.
 *
 * A job that runs many times a day gets three goes before an error counts:
 * a provider that didn't answer once has usually answered by the next run.
 */
export function jobState(
  info: JobInfo,
  run: JobRunRow | undefined,
  trackedSince: Date | null,
  now: Date,
): JobState {
  const minutesSince = (d: Date) => (now.getTime() - d.getTime()) / MINUTE;

  if (!run) {
    return trackedSince && minutesSince(trackedSince) > info.lateAfter
      ? 'late'
      : 'waiting';
  }
  if (minutesSince(run.lastRunAt) > info.lateAfter) return 'late';
  const allowed = info.lateAfter < DAY_MINUTES ? 3 : 1;
  return run.errorsInARow >= allowed ? 'error' : 'ok';
}
