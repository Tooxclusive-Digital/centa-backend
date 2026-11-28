import { CycleService } from 'src/modules/performance/cycle/cycle.service';

import { startApp, type Harness } from './harness';

/*
 * A cycle made ahead of time starts as a draft, and becomes active on its
 * own once its start date comes (the 1am cycle job), so nobody has to
 * switch it on by hand.
 */
describe('performance cycles', () => {
  let h: Harness;
  let token: string;
  const day = (offset: number) =>
    new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

  beforeAll(async () => {
    h = await startApp();
    const company = await h.registerCompany('super_admin');
    token = (await h.signIn(company.email, company.password)).token!;
  });
  afterAll(() => h?.stop());

  async function create(name: string, startDate: string, endDate: string) {
    const res = await h.api('POST', '/api/performance-cycle', {
      token,
      body: { name, startDate, endDate },
    });
    expect(res.status).toBeLessThan(300);
    return res.json.data.id as string;
  }

  async function statusOf(id: string) {
    // Through the API, which reads the cache, as the dashboard does.
    const list = await h.api('GET', '/api/performance-cycle', { token });
    return (list.json.data as { id: string; status: string }[]).find(
      (cycle) => cycle.id === id,
    )?.status;
  }

  it('starts a draft cycle when its start date comes, and leaves later ones', async () => {
    const soon = await create('Starts tomorrow', day(1), day(30));
    const later = await create('Starts next month', day(31), day(60));
    expect(await statusOf(soon)).toBe('draft');
    expect(await statusOf(later)).toBe('draft');

    // The job runs on the day the first one starts.
    const started = await h.get(CycleService).activateStartedCycles(day(1));
    expect(started).toBeGreaterThanOrEqual(1);

    expect(await statusOf(soon)).toBe('active');
    expect(await statusOf(later)).toBe('draft');
  });

  it('leaves an active cycle as it is', async () => {
    // Already under way when it was made, so active from the start.
    const running = await create('Already started', day(-30), day(0));
    expect(await statusOf(running)).toBe('active');
    await h.get(CycleService).activateStartedCycles(day(0));
    expect(await statusOf(running)).toBe('active');
  });
});
