import { accrualFrequenciesDue } from './accrual-schedule';

describe('leave accrual schedule', () => {
  it('accrues monthly policies every month', () => {
    for (let month = 0; month < 12; month++) {
      expect(accrualFrequenciesDue(month)).toContain('monthly');
    }
  });

  it('accrues quarterly policies at the start of each quarter', () => {
    const months = [...Array(12).keys()].filter((m) =>
      accrualFrequenciesDue(m).includes('quarterly'),
    );
    expect(months).toEqual([0, 3, 6, 9]);
  });

  it('accrues annual policies in January only', () => {
    const months = [...Array(12).keys()].filter((m) =>
      accrualFrequenciesDue(m).includes('annually'),
    );
    expect(months).toEqual([0]);
  });
});
