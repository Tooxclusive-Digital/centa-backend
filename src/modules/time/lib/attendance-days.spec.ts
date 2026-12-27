import { addDaysKey, endsNextDay, shiftOn, workDayOf } from './attendance-days';

describe('shift hours', () => {
  it('end the next day when the end isn’t after the start', () => {
    expect(endsNextDay('22:00', '06:00')).toBe(true);
    expect(endsNextDay('16:00:00', '00:00:00')).toBe(true);
    // A 24-hour shift.
    expect(endsNextDay('08:00:00', '08:00')).toBe(true);
    expect(endsNextDay('09:00', '17:00:00')).toBe(false);
  });

  it('are worked out in the time zone given', () => {
    expect(shiftOn('2026-12-31', '22:00', '06:00', 'Africa/Lagos')).toEqual({
      start: new Date('2026-12-31T21:00:00Z'),
      end: new Date('2027-01-01T05:00:00Z'),
    });
    expect(shiftOn('2026-12-31', '09:00', '17:00', 'Africa/Lagos')).toEqual({
      start: new Date('2026-12-31T08:00:00Z'),
      end: new Date('2026-12-31T16:00:00Z'),
    });
  });

  it('count on the day the shift started', () => {
    const clockIn = new Date('2027-03-01T23:30:00Z');
    expect(workDayOf({ clockIn }, 'Africa/Lagos')).toBe('2027-03-02');
    expect(workDayOf({ clockIn, workDate: '2027-03-01' }, 'Africa/Lagos')).toBe(
      '2027-03-01',
    );
    expect(addDaysKey('2027-02-28', 1)).toBe('2027-03-01');
  });
});
