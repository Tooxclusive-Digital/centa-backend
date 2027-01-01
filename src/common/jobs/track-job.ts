import { AsyncLocalStorage } from 'node:async_hooks';
import type { JobKey } from './job-catalogue';

export type JobRun = {
  job: JobKey;
  finishedAt: Date;
  durationMs: number;
  /** The first error it threw or logged; null when it went well. */
  error: string | null;
};

type Recorder = (run: JobRun) => Promise<void>;

const MAX_ERROR = 500;

const current = new AsyncLocalStorage<{ error: string | null }>();
// Set once by JobRunsService on the live server; until then (tests,
// development) a tracked job just runs.
let recorder: Recorder | null = null;

export function setJobRecorder(fn: Recorder | null) {
  recorder = fn;
}

const messageOf = (err: unknown) =>
  err instanceof Error ? err.message : String(err);

/**
 * Called by the logger for every error line. Most jobs go company by company,
 * and log an error rather than stop, so without this they'd all look fine.
 */
export function noteJobError(err: unknown) {
  const run = current.getStore();
  if (run && run.error === null) {
    run.error = messageOf(err).slice(0, MAX_ERROR);
  }
}

const isStack = (text: string) => /\n\s*at /.test(text);

/**
 * The words of a logged error, from the arguments pino was given: what was
 * being done and why it failed, wherever in the line each was put.
 */
export function errorFromLogArgs(args: readonly unknown[]): string {
  const line = (
    typeof args[0] === 'object' && args[0] !== null ? args[0] : {}
  ) as Record<string, unknown>;

  const words = args.find(
    (a): a is string => typeof a === 'string' && !isStack(a),
  );
  const what = words ?? (typeof line.op === 'string' ? line.op : undefined);

  const cause =
    args.find((a) => a instanceof Error) ??
    [line.err, line.error, line.msg, line.errorMessage].find((v) => v);
  const why = cause === undefined ? undefined : messageOf(cause);

  if (what && why && !what.includes(why)) return `${what}: ${why}`;
  return what ?? why ?? 'Error with no message';
}

/**
 * Records how each run of a scheduled job went, for Centa Control. Goes with
 * @Cron on the method. What the job throws is thrown on, as before.
 */
export function TrackJob(job: JobKey): MethodDecorator {
  return (_target, _name, descriptor: PropertyDescriptor) => {
    const original = descriptor.value as (...args: unknown[]) => unknown;

    const tracked = function (this: unknown, ...args: unknown[]) {
      const record = recorder;
      if (!record) return original.apply(this, args);

      const run: { error: string | null } = { error: null };
      return current.run(run, async () => {
        const startedAt = Date.now();
        try {
          return await original.apply(this, args);
        } catch (err) {
          noteJobError(err);
          throw err;
        } finally {
          await record({
            job,
            finishedAt: new Date(),
            durationMs: Date.now() - startedAt,
            error: run.error,
          });
        }
      });
    };

    // @Cron leaves its schedule on the function itself. Carry it over, so
    // the job still runs whichever of the two decorators comes first.
    for (const key of Reflect.getMetadataKeys(original)) {
      Reflect.defineMetadata(key, Reflect.getMetadata(key, original), tracked);
    }
    descriptor.value = tracked;
    return descriptor;
  };
}
