import {
  employedOn,
  headcountReport,
  lastMonths,
  leaveKindOf,
  monthsBetween,
  monthsIn,
  movementsReport,
  tenureReport,
  toDay,
  turnoverReport,
  type PersonRow,
} from './people-report.calc';

let n = 0;
const person = (over: Partial<PersonRow>): PersonRow => ({
  id: `p${++n}`,
  name: `Person ${n}`,
  departmentId: 'd1',
  department: 'Sales',
  locationId: 'l1',
  location: 'Lagos',
  jobRole: 'Rep',
  status: 'active',
  start: '2020-01-01',
  end: null,
  leaveKind: null,
  reason: null,
  ...over,
});

describe('people report calculations', () => {
  it('reads days from text, timestamps and dates, and refuses the rest', () => {
    expect(toDay('2025-03-04')).toBe('2025-03-04');
    expect(toDay('2025-03-04T10:00:00.000Z')).toBe('2025-03-04');
    expect(toDay(new Date('2025-03-04T00:00:00Z'))).toBe('2025-03-04');
    expect(toDay('2025-02-30')).toBeNull();
    expect(toDay('04/03/2025')).toBeNull();
    expect(toDay(null)).toBeNull();
  });

  it('tells voluntary from involuntary leavers', () => {
    expect(leaveKindOf('terminated', 'Resigned')).toBe('voluntary');
    expect(leaveKindOf('terminated', 'Retired')).toBe('voluntary');
    expect(leaveKindOf('terminated', 'Fired')).toBe('involuntary');
    expect(leaveKindOf('terminated', 'Laid Off')).toBe('involuntary');
    expect(leaveKindOf('terminated', 'Mutual Agreement')).toBe('other');
    expect(leaveKindOf('resigned', null)).toBe('voluntary');
    expect(leaveKindOf('terminated', null)).toBe('involuntary');
    expect(leaveKindOf('inactive', null)).toBe('other');
  });

  it('counts whole months as anniversaries do', () => {
    expect(monthsBetween('2024-01-31', '2024-02-29')).toBe(0);
    expect(monthsBetween('2024-01-15', '2024-02-15')).toBe(1);
    expect(monthsBetween('2020-06-01', '2025-05-31')).toBe(59);
    expect(monthsBetween('2025-06-01', '2025-01-01')).toBe(0);
  });

  it('lists months up to today, across a new year', () => {
    expect(lastMonths('2026-02-10', 3)).toEqual([
      { key: '2025-12', from: '2025-12-01', to: '2025-12-31' },
      { key: '2026-01', from: '2026-01-01', to: '2026-01-31' },
      { key: '2026-02', from: '2026-02-01', to: '2026-02-10' },
    ]);
    expect(
      monthsIn('2025-11-15', '2026-01-05').map((m) => [m.from, m.to]),
    ).toEqual([
      ['2025-11-15', '2025-11-30'],
      ['2025-12-01', '2025-12-31'],
      ['2026-01-01', '2026-01-05'],
    ]);
  });

  it("doesn't count people who haven't joined, or have left", () => {
    expect(employedOn(person({ start: '2026-03-01' }), '2026-02-28')).toBe(
      false,
    );
    expect(employedOn(person({ status: 'onboarding' }), '2026-02-28')).toBe(
      false,
    );
    expect(employedOn(person({ start: null }), '2026-02-28')).toBe(false);
    // The end date is the first day they're no longer counted.
    expect(employedOn(person({ end: '2026-02-28' }), '2026-02-27')).toBe(true);
    expect(employedOn(person({ end: '2026-02-28' }), '2026-02-28')).toBe(false);
  });

  it('keeps headcount, joiners and leavers in step month by month', () => {
    const people = [
      person({}),
      person({}),
      person({ start: '2026-01-10' }),
      person({ status: 'resigned', end: '2026-02-05', leaveKind: 'voluntary' }),
      person({
        start: '2026-02-01',
        status: 'terminated',
        end: '2026-02-20',
        leaveKind: 'involuntary',
      }),
    ];
    const report = headcountReport(people, '2026-02-15', 3);
    expect(report.total).toBe(4);
    expect(report.startOfPeriod).toBe(3);
    expect(report.trend).toEqual([
      { month: '2025-12', headcount: 3, joiners: 0, leavers: 0 },
      { month: '2026-01', headcount: 4, joiners: 1, leavers: 0 },
      // The leaver on the 20th is still to come on the 15th.
      { month: '2026-02', headcount: 4, joiners: 1, leavers: 1 },
    ]);
    expect(report.byDepartment).toEqual([
      { id: 'd1', name: 'Sales', count: 4 },
    ]);
  });

  it('lists joiners and leavers in a range, newest first', () => {
    const people = [
      person({ start: '2025-12-01' }),
      person({ start: '2026-01-20' }),
      person({
        start: '2024-01-01',
        status: 'resigned',
        end: '2026-01-31',
        leaveKind: 'voluntary',
        reason: 'Better offer',
      }),
    ];
    const report = movementsReport(people, '2025-12-01', '2026-01-31');
    expect(report.joiners.map((j) => j.date)).toEqual([
      '2026-01-20',
      '2025-12-01',
    ]);
    expect(report.leavers).toEqual([
      expect.objectContaining({
        date: '2026-01-31',
        kind: 'voluntary',
        reason: 'Better offer',
        monthsOfService: 24,
      }),
    ]);
    expect(report.net).toBe(1);
    expect(report.byMonth).toEqual([
      { month: '2025-12', joiners: 1, leavers: 0 },
      { month: '2026-01', joiners: 1, leavers: 1 },
    ]);
  });

  it('works out turnover against the average headcount', () => {
    const steady = Array.from({ length: 10 }, () => person({}));
    const leaver = person({
      status: 'resigned',
      end: '2026-01-15',
      leaveKind: 'voluntary',
    });
    const early = person({
      start: '2025-11-01',
      status: 'terminated',
      end: '2026-02-01',
      leaveKind: 'involuntary',
    });
    const report = turnoverReport([...steady, leaver, early], '2026-02-28', 3);
    // Months average 12, 11.5 and 10.5 people: 11.33 on average.
    expect(report.averageHeadcount).toBe(11.3);
    expect(report.leavers).toBe(2);
    expect(report.rate).toBe(17.6);
    expect(report.voluntary).toBe(1);
    expect(report.involuntary).toBe(1);
    expect(report.earlyLeavers).toBe(1);
    expect(report.byMonth.map((m) => m.leavers)).toEqual([0, 1, 1]);
    expect(report.byReason).toEqual([
      { id: null, name: 'Not recorded', count: 2 },
    ]);
  });

  it('groups length of service and finds the median', () => {
    const people = [
      person({ start: '2026-01-01' }),
      person({ start: '2025-03-01' }),
      person({ start: '2022-03-01', departmentId: 'd2', department: 'Ops' }),
      person({ start: '2014-03-01', departmentId: 'd2', department: 'Ops' }),
      person({ status: 'resigned', start: '2010-01-01', end: '2020-01-01' }),
    ];
    const report = tenureReport(people, '2026-03-01');
    expect(report.total).toBe(4);
    expect(report.buckets.map((b) => b.count)).toEqual([1, 0, 1, 1, 0, 1]);
    expect(report.medianMonths).toBe(30);
    expect(report.people[0]).toEqual(
      expect.objectContaining({ startDate: '2014-03-01', months: 144 }),
    );
    expect(report.byDepartment[0]).toEqual({
      id: 'd2',
      name: 'Ops',
      people: 2,
      averageMonths: 96,
    });
  });
});
