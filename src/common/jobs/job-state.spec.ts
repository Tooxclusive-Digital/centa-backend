import { JOBS } from './job-catalogue';
import { JobRunRow, jobState } from './job-state';

const NOW = new Date('2027-01-04T12:00:00Z');
const ago = (hours: number) => new Date(NOW.getTime() - hours * 3_600_000);
const run = (over: Partial<JobRunRow> = {}) =>
  ({ lastRunAt: ago(1), errorsInARow: 0, ...over }) as JobRunRow;

describe('jobState', () => {
  it('is late once it has missed its time, with room for a deploy', () => {
    expect(jobState(JOBS.billing, run({ lastRunAt: ago(25) }), null, NOW)).toBe(
      'ok',
    );
    expect(jobState(JOBS.billing, run({ lastRunAt: ago(27) }), null, NOW)).toBe(
      'late',
    );
  });

  it("doesn't call a weekday job late over a weekend", () => {
    const friday = run({ lastRunAt: ago(72) });
    expect(jobState(JOBS['slack-whos-out'], friday, null, NOW)).toBe('ok');
  });

  it('gives a job that has never run its chance first', () => {
    expect(jobState(JOBS.billing, undefined, null, NOW)).toBe('waiting');
    expect(jobState(JOBS.billing, undefined, ago(5), NOW)).toBe('waiting');
    expect(jobState(JOBS.billing, undefined, ago(30), NOW)).toBe('late');
  });

  it('counts one error of a daily job, and three in a row of a frequent one', () => {
    const errors = (errorsInARow: number) => run({ errorsInARow });
    const soon = JOBS['one-on-ones-soon'];
    const justNow = (n: number) => ({ ...errors(n), lastRunAt: NOW });
    expect(jobState(JOBS.billing, errors(1), null, NOW)).toBe('error');
    expect(jobState(soon, justNow(2), null, NOW)).toBe('ok');
    expect(jobState(soon, justNow(3), null, NOW)).toBe('error');
  });
});
