import { datesInRange, planWorkingDays } from './working-days';

// 30 November 2026 is a Monday.
const MONDAY = '2026-11-30';
const MON_TO_FRI = [1, 2, 3, 4, 5];

describe('setting the days someone works', () => {
  it('covers whole weeks from the first day', () => {
    const days = datesInRange(MONDAY, 2);
    expect(days).toHaveLength(14);
    expect(days[0]).toEqual({ date: '2026-11-30', weekday: 1 });
    expect(days[6]).toEqual({ date: '2026-12-06', weekday: 0 });
  });

  it('adds the ticked days for someone with no shifts', () => {
    const plan = planWorkingDays([], {
      shiftId: 'day',
      weekdays: MON_TO_FRI,
      weekStart: MONDAY,
      weeks: 1,
    });
    expect(plan.add).toEqual([
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
    ]);
    expect(plan.move).toEqual([]);
    expect(plan.remove).toEqual([]);
  });

  it('keeps what already matches, moves other shifts and clears unticked days', () => {
    const plan = planWorkingDays(
      [
        { id: 'mon', shiftDate: '2026-11-30', shiftId: 'day' },
        { id: 'tue', shiftDate: '2026-12-01', shiftId: 'night' },
        { id: 'sat', shiftDate: '2026-12-05', shiftId: 'day' },
      ],
      { shiftId: 'day', weekdays: MON_TO_FRI, weekStart: MONDAY, weeks: 1 },
    );
    expect(plan.add).toEqual(['2026-12-02', '2026-12-03', '2026-12-04']);
    expect(plan.move).toEqual(['tue']);
    expect(plan.remove).toEqual(['sat']);
  });

  it('leaves one shift on a day that had two', () => {
    const plan = planWorkingDays(
      [
        { id: 'a', shiftDate: '2026-11-30', shiftId: 'day' },
        { id: 'b', shiftDate: '2026-11-30', shiftId: 'day' },
      ],
      { shiftId: 'day', weekdays: [1], weekStart: MONDAY, weeks: 1 },
    );
    expect(plan.remove).toEqual(['b']);
  });

  it('repeats the pattern for every week asked for', () => {
    const plan = planWorkingDays([], {
      shiftId: 'day',
      weekdays: [1],
      weekStart: MONDAY,
      weeks: 4,
    });
    expect(plan.add).toEqual([
      '2026-11-30',
      '2026-12-07',
      '2026-12-14',
      '2026-12-21',
    ]);
  });
});
