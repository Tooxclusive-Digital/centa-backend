import { startsAfterPayMonth } from './started';

describe('who has started by a pay run', () => {
  it.each([
    ['2027-01-01', '2026-12-31', true],
    ['2027-01-12T00:00:00.000Z', '2026-12-25', true],
    // From the first of the month they're in it, even after pay day.
    ['2026-12-01', '2026-12-25', false],
    ['2026-12-29', '2026-12-25', false],
    ['2019-06-03', '2026-12-25', false],
    // Never leaves someone unpaid over a date it can't read.
    ['June 2019', '2026-12-25', false],
  ])('starting %s, paid %s: left out is %s', (start, payDate, leftOut) => {
    expect(startsAfterPayMonth(start, payDate)).toBe(leftOut);
  });
});
