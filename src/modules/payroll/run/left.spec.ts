import { leavingIn, shareOfMonth } from './left';

describe('whether someone is paid in the month they leave', () => {
  const resigned = (endDate: string | null, offboardingDate = null) => ({
    employmentStatus: 'resigned',
    endDate,
    offboardingDate,
  });
  const active = (
    offboardingDate: string | null,
    endDate: string | null = null,
  ) => ({ employmentStatus: 'active', endDate, offboardingDate });

  it.each([
    ['left on the 20th', resigned('2026-12-20'), 'leaving'],
    ['left on the 1st', resigned('2026-12-01'), 'leaving'],
    ['left on the last day', resigned('2026-12-31'), 'leaving'],
    ['left the day before the month', resigned('2026-11-30'), 'left'],
    // December run late, in January: they worked all of December.
    ['left the month after', resigned('2027-01-10'), 'staying'],
    ['former staff with no last day', resigned(null), 'left'],
    ['still working out their notice', active('2026-12-28'), 'leaving'],
    // January run early: they'll have gone by then.
    ['gone before the month starts', active('2026-11-28'), 'left'],
    ['leaving next month', active('2027-01-15'), 'staying'],
    ['not leaving', active(null), 'staying'],
    ['came back after leaving', active(null, '2026-12-05'), 'staying'],
  ])('%s', (_who, person, is) => {
    expect(leavingIn(person, '2026-12-25').is).toBe(is);
  });

  it('gives their last day', () => {
    expect(leavingIn(active('2026-12-28T00:00:00.000Z'), '2026-12-25')).toEqual(
      { is: 'leaving', lastDay: '2026-12-28' },
    );
  });
});

describe('part of a month’s pay', () => {
  it.each([
    // November 2026 has 30 days, 21 of them weekdays.
    ['leaves on the 20th', { to: '2026-11-20' }, 20 / 30],
    ['starts on the 16th', { from: '2026-11-16' }, 15 / 30],
    ['comes and goes', { from: '2026-11-10', to: '2026-11-19' }, 10 / 30],
    ['leaves on the 1st', { to: '2026-11-01' }, 1 / 30],
    ['the whole month', {}, 1],
    ['leaves on the last day', { to: '2026-11-30' }, 1],
    ['dates the wrong way round', { from: '2026-11-20', to: '2026-11-10' }, 0],
  ])('calendar days: %s', (_who, dates, share) => {
    expect(
      shareOfMonth({
        payDate: '2026-11-25',
        method: 'calendar_days',
        ...dates,
      }).toNumber(),
    ).toBeCloseTo(share, 10);
  });

  it.each([
    ['leaves on Friday the 20th', { to: '2026-11-20' }, 15 / 21],
    // The weekend after adds nothing.
    ['leaves on Sunday the 22nd', { to: '2026-11-22' }, 15 / 21],
    ['starts on Monday the 16th', { from: '2026-11-16' }, 11 / 21],
  ])('working days: %s', (_who, dates, share) => {
    expect(
      shareOfMonth({
        payDate: '2026-11-25',
        method: 'working_days',
        ...dates,
      }).toNumber(),
    ).toBeCloseTo(share, 10);
  });
});
