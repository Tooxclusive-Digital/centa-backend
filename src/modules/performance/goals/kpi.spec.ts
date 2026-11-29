import {
  achievement,
  kpiColumns,
  kpiStatus,
  progressFor,
  valueAtProgress,
  type Kpi,
} from './kpi';

const sales: Kpi = {
  unit: 'currency',
  start: 0,
  target: 10_000_000,
  direction: 'increase',
};
const costPerHire: Kpi = {
  unit: 'currency',
  start: 300_000,
  target: 200_000,
  direction: 'decrease',
};

describe('KPIs', () => {
  it('measures how far from start to target an actual is', () => {
    expect(achievement(sales, 8_000_000)).toBeCloseTo(0.8);
    expect(achievement(sales, 12_000_000)).toBeCloseTo(1.2);
    expect(achievement(sales, null)).toBe(0);
    expect(achievement(costPerHire, 250_000)).toBeCloseTo(0.5);
    expect(achievement(costPerHire, 350_000)).toBe(0);
  });

  it('turns it into progress, capped at 100, and back', () => {
    expect(progressFor(sales, 8_000_000)).toBe(80);
    expect(progressFor(sales, 12_000_000)).toBe(100);
    expect(valueAtProgress(sales, 40)).toBe(4_000_000);
    expect(valueAtProgress(costPerHire, 50)).toBe(250_000);
  });

  it('compares achievement with the time gone', () => {
    const today = new Date('2026-07-01T00:00:00Z'); // half way through the year
    const status = (actual: number) =>
      kpiStatus(sales, actual, '2026-01-01', '2026-12-31', today);
    expect(status(10_000_000)).toBe('achieved');
    expect(status(4_500_000)).toBe('on_track');
    expect(status(3_000_000)).toBe('at_risk');
    expect(status(1_000_000)).toBe('off_track');
  });

  it('keeps the saved measure for anything an edit leaves out', () => {
    const saved = {
      kpiUnit: 'currency',
      kpiStart: '0.00',
      kpiTarget: '10000000.00',
      kpiDirection: 'increase',
    };
    expect(kpiColumns({ kpiTarget: 9_000_000 }, saved)).toEqual({
      kpiUnit: 'currency',
      kpiStart: '0',
      kpiTarget: '9000000',
      kpiDirection: 'increase',
    });
    expect(kpiColumns({ kpiUnit: null }, saved)?.kpiTarget).toBeNull();
    expect(kpiColumns({ kpiUnit: undefined }, saved)).toBeUndefined();
  });

  it('checks what people save', () => {
    expect(kpiColumns({ title: 'x' } as never)).toBeUndefined();
    expect(kpiColumns({ kpiUnit: null })).toEqual({
      kpiUnit: null,
      kpiStart: null,
      kpiTarget: null,
      kpiDirection: null,
    });
    expect(kpiColumns({ kpiUnit: 'currency', kpiTarget: 10_000_000 })).toEqual({
      kpiUnit: 'currency',
      kpiStart: '0',
      kpiTarget: '10000000',
      kpiDirection: 'increase',
    });
    expect(() => kpiColumns({ kpiUnit: 'currency' })).toThrow('Set a target');
    expect(() => kpiColumns({ kpiTarget: 5 })).toThrow('Choose a unit');
    expect(() =>
      kpiColumns({ kpiUnit: 'number', kpiStart: 300, kpiTarget: 200 }),
    ).toThrow('above the starting value');
    expect(() =>
      kpiColumns({
        kpiUnit: 'currency',
        kpiStart: 300,
        kpiTarget: 400,
        kpiDirection: 'decrease',
      }),
    ).toThrow('below the starting value');
  });
});
