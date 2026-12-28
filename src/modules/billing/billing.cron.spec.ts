import { BillingCron } from './billing.cron';

describe('BillingCron', () => {
  const setting = process.env.RUN_JOBS;
  const cron = () => {
    const it = new BillingCron(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );
    return { it, run: jest.spyOn(it, 'run').mockResolvedValue() };
  };

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    if (setting === undefined) delete process.env.RUN_JOBS;
    else process.env.RUN_JOBS = setting;
  });

  it('runs soon after the backend starts', () => {
    process.env.RUN_JOBS = 'true';
    const { it: billing, run } = cron();
    billing.onApplicationBootstrap();
    jest.advanceTimersByTime(60_000);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('doesn’t run where jobs are off', () => {
    process.env.RUN_JOBS = 'false';
    const { it: billing, run } = cron();
    billing.onApplicationBootstrap();
    jest.advanceTimersByTime(60_000);
    expect(run).not.toHaveBeenCalled();
  });
});
