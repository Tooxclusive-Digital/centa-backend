import { BullExplorer } from '@nestjs/bullmq/dist/bull.explorer';
import { Worker, type Processor, type WorkerOptions } from 'bullmq';

/**
 * Background jobs (crons, intervals, timeouts and queue workers) run unless
 * RUN_JOBS=false. Set that on a development machine whose backend points at
 * the shared database and Redis, so it neither repeats production's
 * scheduled work nor takes production's queued jobs.
 */
export const jobsEnabled = (env: NodeJS.ProcessEnv = process.env) =>
  (env.RUN_JOBS ?? 'true').trim().toLowerCase() !== 'false';

/**
 * The live server, where job runs are recorded and reported to Centa
 * Control. A development machine can point at the same database, and mustn't
 * answer for it.
 */
export const isLiveServer = (env: NodeJS.ProcessEnv = process.env) =>
  env.NODE_ENV === 'production' && jobsEnabled(env);

/**
 * A queue worker that doesn't start when jobs are off. Decided when each
 * worker is created, after the config module has loaded .env. Jobs can
 * still be added to the queues; another backend runs them.
 */
class SwitchableWorker extends Worker {
  constructor(
    name: string,
    processor?: string | URL | null | Processor,
    opts?: WorkerOptions,
  ) {
    super(
      name,
      processor,
      opts && !jobsEnabled() ? { ...opts, autorun: false } : opts,
    );
  }
}

/** Call before the app is created (main.ts). */
export function useSwitchableWorkers() {
  // @nestjs/bullmq's hook for a custom Worker class (as BullMQ Pro uses).
  BullExplorer.workerClass = SwitchableWorker;
}
