import { TeamService } from './team.service';

const service = new TeamService(
  {} as never,
  {} as never,
  {} as never,
  {} as never,
  {} as never,
  {} as never,
  {} as never,
);
const comingUp = (
  person: Record<string, unknown>,
  today = '2026-11-09',
  until = '2026-12-09',
) =>
  (
    service as unknown as {
      comingUp: (
        p: unknown[],
        t: string,
        u: string,
        n: () => string,
      ) => {
        kind: string;
        date: string;
        inDays: number;
        years: number | null;
      }[];
    }
  )
    .comingUp(
      [
        {
          id: 'p',
          avatarUrl: null,
          employmentStatus: 'active',
          employmentStartDate: 'x',
          probationEndDate: null,
          confirmed: true,
          dateOfBirth: null,
          ...person,
        },
      ],
      today,
      until,
      () => 'Name',
    )
    .map((item) => [item.kind, item.date, item.inDays, item.years]);

describe('my team: coming up', () => {
  it('finds a birthday in the next 30 days, and today', () => {
    expect(comingUp({ dateOfBirth: '1990-11-20' })).toEqual([
      ['birthday', '2026-11-20', 11, null],
    ]);
    expect(comingUp({ dateOfBirth: '1990-11-09' })).toEqual([
      ['birthday', '2026-11-09', 0, null],
    ]);
  });

  it('wraps into next year, and moves 29 February to the 28th', () => {
    expect(
      comingUp({ dateOfBirth: '1990-01-03' }, '2026-12-20', '2027-01-19'),
    ).toEqual([['birthday', '2027-01-03', 14, null]]);
    expect(
      comingUp({ dateOfBirth: '2000-02-29' }, '2027-02-10', '2027-03-12'),
    ).toEqual([['birthday', '2027-02-28', 18, null]]);
  });

  it('counts work anniversaries, from the first full year', () => {
    expect(comingUp({ employmentStartDate: '2023-11-15' })).toEqual([
      ['anniversary', '2026-11-15', 6, 3],
    ]);
    expect(comingUp({ employmentStartDate: '2026-11-15' })).toEqual([]);
  });

  it('keeps an overdue probation until someone confirms them', () => {
    expect(
      comingUp({
        employmentStatus: 'probation',
        probationEndDate: '2026-11-01',
      }),
    ).toEqual([['probation', '2026-11-01', -8, null]]);
    expect(comingUp({ probationEndDate: '2026-11-12' })).toEqual([]);
  });

  it('ignores dates it cannot read', () => {
    expect(
      comingUp({ dateOfBirth: 'n/a', employmentStartDate: 'soon' }),
    ).toEqual([]);
  });
});
