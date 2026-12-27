import axios from 'axios';
import { format } from 'date-fns';
import { PaySchedulesService } from './pay-schedules.service';

jest.mock('axios');

describe('moving payday off weekends and holidays', () => {
  const schedules = new PaySchedulesService(
    null as never,
    null as never,
    null as never,
    null as never,
  );
  const holidays = (...dates: string[]) =>
    jest
      .mocked(axios.get)
      .mockResolvedValue({ data: dates.map((date) => ({ date })) });
  const paydayFor = async (date: string) =>
    format(
      await (
        schedules as unknown as {
          adjustForWeekendAndHoliday: (d: Date, c: string) => Promise<Date>;
        }
      ).adjustForWeekendAndHoliday(new Date(`${date}T12:00:00`), 'NG'),
      'EEE yyyy-MM-dd',
    );

  it('keeps an ordinary weekday', async () => {
    holidays();
    expect(await paydayFor('2026-11-30')).toBe('Mon 2026-11-30');
  });

  it('goes to the Friday before a weekend', async () => {
    holidays();
    expect(await paydayFor('2026-10-31')).toBe('Fri 2026-10-30');
  });

  it('goes to the Friday before when the Monday is a holiday', async () => {
    holidays('2026-11-30');
    expect(await paydayFor('2026-11-30')).toBe('Fri 2026-11-27');
  });

  it('moves dates already saved for a weekend, and leaves past ones', async () => {
    holidays('2026-11-30');
    const saved = [
      '2026-10-30',
      '2026-11-29',
      '2026-12-31',
      '2027-01-29',
      '2027-02-26',
    ].map((date) => new Date(`${date}T12:00:00`).toISOString());
    const row = {
      id: 'schedule',
      companyId: 'company',
      startDate: '2026-01-01',
      payFrequency: 'monthly',
      country: 'Nigeria',
      paySchedule: saved,
    };
    const set = jest.fn((_values: { paySchedule: Date[] }) => ({
      where: () => ({ execute: () => Promise.resolve() }),
    }));
    const from = {
      innerJoin: () => ({
        where: () => ({ execute: () => Promise.resolve([row]) }),
      }),
    };
    const service = new PaySchedulesService(
      {
        select: () => ({ from: () => from }),
        update: () => ({ set }),
      } as never,
      null as never,
      null as never,
      { bumpCompanyVersion: jest.fn() } as never,
    );
    const moved = async (now: string) => {
      set.mockClear();
      await service.extendRunningOutSchedules(new Date(`${now}T12:00:00`));
      return set.mock.calls[0]?.[0].paySchedule.map((d) =>
        format(d, 'yyyy-MM-dd'),
      );
    };
    expect(await moved('2026-11-10')).toEqual([
      '2026-10-30',
      '2026-11-27',
      '2026-12-31',
      '2027-01-29',
      '2027-02-26',
    ]);
    // Nothing to move, and enough dates ahead.
    expect(await moved('2026-11-29')).toBeUndefined();
  });

  it('goes past a holiday just before the weekend too', async () => {
    holidays('2026-10-30', '2026-10-29');
    expect(await paydayFor('2026-10-31')).toBe('Wed 2026-10-28');
  });
});
