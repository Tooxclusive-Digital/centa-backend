import {
  healthReport,
  HealthReporterService,
  reportsTo,
} from './health-reporter.service';
import type { HealthView } from './platform-health.service';

const AT = new Date('2027-01-01T05:20:00Z');
const view: HealthView = {
  checkedAt: AT,
  checks: [
    {
      key: 'pay-no-payslip',
      group: 'pay',
      title: 'Approved pay with no payslip',
      means: "They can't see it.",
      todo: 'Open the pay run.',
      status: 'found',
      count: 2,
      items: [
        {
          ref: 'r1',
          companyId: 'c1',
          company: 'A company',
          label: 'Employee E-001',
          since: null,
        },
      ],
      error: null,
      foundSince: AT,
      checkedAt: AT,
    },
  ],
  jobs: [
    {
      key: 'billing',
      label: 'Plan renewals',
      does: 'Renews plans.',
      every: 'Every day',
      state: 'error',
      lastRunAt: AT,
      lastOkAt: null,
      lastDurationMs: 800,
      lastError: 'Failed query: select 1\nparams: someone@x.test',
      lastErrorAt: AT,
    },
  ],
};
const to = { url: 'https://logs.x.test/health-report', token: 't' };

describe('healthReport', () => {
  it('sends counts, and never what was found or what a query was given', () => {
    const sent = JSON.parse(JSON.stringify(healthReport(view, {})));
    expect(sent.checks[0]).toEqual({
      key: 'pay-no-payslip',
      group: 'Pay',
      title: 'Approved pay with no payslip',
      means: "They can't see it.",
      status: 'found',
      count: 2,
      since: AT.toISOString(),
    });
    expect(sent.jobs[0]).toMatchObject({
      name: 'Plan renewals',
      state: 'error',
      last_ms: 800,
      last_error: 'Failed query: select 1',
    });
    for (const secret of ['A company', 'E-001', 'someone@x.test']) {
      expect(JSON.stringify(sent)).not.toContain(secret);
    }
  });

  it('links to the Health page when the admin app has a live address', () => {
    const link = (ADMIN_URL?: string) => healthReport(view, { ADMIN_URL }).link;
    expect(link('https://admin.x.test/')).toBe('https://admin.x.test/health');
    expect(link('http://localhost:5173')).toBeNull();
    expect(link()).toBeNull();
  });
});

describe('reportsTo', () => {
  const live = {
    NODE_ENV: 'production',
    LOGTAIL_SOURCE_TOKEN: 't',
    LOGTAIL_INGEST_HOST: 'logs.x.test',
  };
  it('is beside the logs, from the live server only', () => {
    expect(reportsTo(live)).toEqual(to);
    expect(reportsTo({ ...live, RUN_JOBS: 'false' })).toBeNull();
    expect(reportsTo({ ...live, NODE_ENV: 'development' })).toBeNull();
    expect(reportsTo({ ...live, LOGTAIL_SOURCE_TOKEN: '' })).toBeNull();
  });
});

describe('HealthReporterService', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  it('warns once while it cannot get through, and never throws', async () => {
    const service: any = new HealthReporterService({
      view: async () => view,
    } as any);
    service.logger = { log: jest.fn(), warn: jest.fn() };
    const answers = [
      () => Promise.reject(new Error('no route')),
      () => Promise.resolve(new Response('Unauthorized', { status: 403 })),
      () => Promise.resolve(new Response(null, { status: 202 })),
    ];
    const post = jest.fn(() => answers.shift()!());
    global.fetch = post as any;

    await service.send(to);
    await service.send(to);
    expect(service.logger.warn).toHaveBeenCalledTimes(1);
    await service.send(to);
    expect(service.logger.log).toHaveBeenCalledTimes(1);

    const [url, init] = post.mock.calls[0] as any;
    expect(url).toBe(to.url);
    expect(init.headers.authorization).toBe('Bearer t');
  });

  it("doesn't send when the figures can't be read", async () => {
    const service: any = new HealthReporterService({
      view: async () => {
        throw new Error('database down');
      },
    } as any);
    service.logger = { log: jest.fn(), warn: jest.fn() };
    global.fetch = jest.fn() as any;
    await service.send(to);
    expect(global.fetch).not.toHaveBeenCalled();
    expect(service.logger.warn).toHaveBeenCalled();
  });
});
