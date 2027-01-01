import { CalendarWatchService } from '../calendar/calendar-watch.service';
import type { IntegrationKey } from '../integration-keys';

describe('CalendarWatchService', () => {
  const serviceWith = (comingSoon: IntegrationKey[]) => {
    const asked: string[] = [];
    const queued: string[] = [];
    const service = new CalendarWatchService(
      {
        allActive: async (provider: string) => {
          asked.push(provider);
          return [{ id: `${provider}-1` }];
        },
      } as any,
      { comingSoon: new Set(comingSoon) } as any,
      {} as any,
      {} as any,
      { queueCheck: async (id: string) => void queued.push(id) } as any,
    );
    return { service, asked, queued };
  };

  it('checks the calendars people have connected', async () => {
    const { service, queued } = serviceWith([]);
    await service.poll();
    expect(queued).toEqual(['google_calendar-1', 'microsoft_calendar-1']);
  });

  it('leaves alone a calendar connected before it was held back', async () => {
    const { service, asked, queued } = serviceWith(['google_calendar']);
    await service.poll();
    expect(asked).toEqual(['microsoft_calendar']);
    expect(queued).toEqual(['microsoft_calendar-1']);
  });
});
