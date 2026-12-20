/**
 * The arithmetic behind the people reports, kept free of the database so it
 * can be tested on its own. Dates are calendar days as 'YYYY-MM-DD' strings,
 * which compare correctly as text.
 *
 * Someone is employed on a day when they've started (start <= day) and
 * haven't left yet (no end date, or end > day): their end date is the day
 * they're no longer counted. So for any month,
 *   headcount at its end = headcount before it + joiners - leavers.
 * People are counted in their current department and office: Centa doesn't
 * keep a history of moves between them.
 */

export type LeaveKind = 'voluntary' | 'involuntary' | 'other';

export type PersonRow = {
  id: string;
  name: string;
  departmentId: string | null;
  department: string | null;
  locationId: string | null;
  location: string | null;
  jobRole: string | null;
  status: string;
  /** First day, or null when it isn't a date. */
  start: string | null;
  /** The day they stop being counted; null while still employed. */
  end: string | null;
  /** Leavers only. */
  leaveKind: LeaveKind | null;
  reason: string | null;
};

export type Filters = { departmentId?: string; locationId?: string };

export type Named = { id: string | null; name: string; count: number };

const NO_DEPARTMENT = 'No department';
const NO_OFFICE = 'No office';

/** 'YYYY-MM-DD' from a date, a timestamp or text; null when it isn't one. */
export function toDay(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : value.toISOString().slice(0, 10);
  }
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) return null;
  const [, y, m, d] = match;
  const date = new Date(Date.UTC(+y, +m - 1, +d));
  return date.getUTCMonth() === +m - 1 ? `${y}-${m}-${d}` : null;
}

/** How a leaver went, from the offboarding type, or else their status. */
export function leaveKindOf(
  status: string,
  terminationType: string | null,
): LeaveKind {
  if (terminationType) {
    if (/resign|retire/i.test(terminationType)) return 'voluntary';
    if (
      /fire|dismiss|laid|lay.?off|redundan|terminat|misconduct/i.test(
        terminationType,
      )
    )
      return 'involuntary';
    return 'other';
  }
  if (status === 'resigned') return 'voluntary';
  if (status === 'terminated') return 'involuntary';
  return 'other';
}

export const filterPeople = (people: PersonRow[], f: Filters) =>
  people.filter(
    (p) =>
      (!f.departmentId || p.departmentId === f.departmentId) &&
      (!f.locationId || p.locationId === f.locationId),
  );

/** Invited but not joined: not yet on the books. */
const counts = (p: PersonRow) => p.status !== 'onboarding' && p.start !== null;

export const employedOn = (p: PersonRow, day: string) =>
  counts(p) && p.start! <= day && (p.end === null || p.end > day);

export const headcountOn = (people: PersonRow[], day: string) =>
  people.filter((p) => employedOn(p, day)).length;

export const joinedBetween = (p: PersonRow, from: string, to: string) =>
  counts(p) && p.start! >= from && p.start! <= to;

export const leftBetween = (p: PersonRow, from: string, to: string) =>
  counts(p) && p.end !== null && p.end >= from && p.end <= to;

// ---------------------------------------------------------------- dates

const pad = (n: number) => String(n).padStart(2, '0');

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Whole months from one day to another, as an anniversary counts them. */
export function monthsBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  let months = (ty - fy) * 12 + (tm - fm);
  if (td < fd) months -= 1;
  return Math.max(0, months);
}

export type Month = { key: string; from: string; to: string };

/** The `count` months ending with the one holding `today`, which ends today. */
export function lastMonths(today: string, count: number): Month[] {
  const [y, m] = today.split('-').map(Number);
  const out: Month[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(Date.UTC(y, m - 1 - i, 1));
    const key = `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}`;
    const last = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
    );
    const end = last.toISOString().slice(0, 10);
    out.push({
      key,
      from: `${key}-01`,
      to: i === 0 && end > today ? today : end,
    });
  }
  return out;
}

/** The months a range touches, each clipped to the range. */
export function monthsIn(from: string, to: string): Month[] {
  const out: Month[] = [];
  let [y, m] = from.split('-').map(Number);
  for (;;) {
    const key = `${y}-${pad(m)}`;
    const first = `${key}-01`;
    if (first > to) break;
    const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
    out.push({
      key,
      from: first < from ? from : first,
      to: last > to ? to : last,
    });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const rate = (leavers: number, average: number) =>
  average > 0 ? round1((leavers / average) * 100) : 0;

function tally<T>(
  items: T[],
  key: (item: T) => { id: string | null; name: string | null },
  emptyName: string,
): Named[] {
  const map = new Map<string, Named>();
  for (const item of items) {
    const { id, name } = key(item);
    const k = id ?? '';
    const hit = map.get(k) ?? { id, name: name ?? emptyName, count: 0 };
    hit.count += 1;
    map.set(k, hit);
  }
  return [...map.values()].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
}

const byDepartment = (p: PersonRow) => ({
  id: p.departmentId,
  name: p.department,
});

// ---------------------------------------------------------------- reports

export function headcountReport(
  people: PersonRow[],
  today: string,
  months: number,
) {
  const current = people.filter((p) => employedOn(p, today));
  const trend = lastMonths(today, months).map((month) => ({
    month: month.key,
    headcount: headcountOn(people, month.to),
    joiners: people.filter((p) => joinedBetween(p, month.from, month.to))
      .length,
    leavers: people.filter((p) => leftBetween(p, month.from, month.to)).length,
  }));
  const before = headcountOn(
    people,
    addDays(lastMonths(today, months)[0].from, -1),
  );
  return {
    asOf: today,
    total: current.length,
    /** At the start of the period, to compare. */
    startOfPeriod: before,
    byDepartment: tally(current, byDepartment, NO_DEPARTMENT),
    byLocation: tally(
      current,
      (p) => ({ id: p.locationId, name: p.location }),
      NO_OFFICE,
    ),
    byStatus: tally(
      current,
      (p) => ({ id: p.status, name: p.status }),
      'unknown',
    ),
    trend,
  };
}

export function movementsReport(people: PersonRow[], from: string, to: string) {
  const joiners = people
    .filter((p) => joinedBetween(p, from, to))
    .sort((a, b) => b.start!.localeCompare(a.start!))
    .map((p) => ({
      employeeId: p.id,
      name: p.name,
      department: p.department,
      jobRole: p.jobRole,
      location: p.location,
      date: p.start!,
    }));
  const leavers = people
    .filter((p) => leftBetween(p, from, to))
    .sort((a, b) => b.end!.localeCompare(a.end!))
    .map((p) => ({
      employeeId: p.id,
      name: p.name,
      department: p.department,
      jobRole: p.jobRole,
      location: p.location,
      date: p.end!,
      kind: p.leaveKind ?? 'other',
      reason: p.reason,
      monthsOfService: monthsBetween(p.start!, p.end!),
    }));
  return {
    from,
    to,
    joinersCount: joiners.length,
    leaversCount: leavers.length,
    net: joiners.length - leavers.length,
    byMonth: monthsIn(from, to).map((month) => ({
      month: month.key,
      joiners: joiners.filter((j) => j.date >= month.from && j.date <= month.to)
        .length,
      leavers: leavers.filter((l) => l.date >= month.from && l.date <= month.to)
        .length,
    })),
    joiners,
    leavers,
  };
}

/** Average headcount over months: the mean of each month's start and end. */
function averageHeadcount(people: PersonRow[], months: Month[]) {
  if (!months.length) return 0;
  const total = months.reduce(
    (sum, month) =>
      sum +
      (headcountOn(people, addDays(month.from, -1)) +
        headcountOn(people, month.to)) /
        2,
    0,
  );
  return total / months.length;
}

export function turnoverReport(
  people: PersonRow[],
  today: string,
  monthCount: number,
) {
  const months = lastMonths(today, monthCount);
  const from = months[0].from;
  const leavers = people.filter((p) => leftBetween(p, from, today));
  const average = averageHeadcount(people, months);
  const voluntary = leavers.filter((p) => p.leaveKind === 'voluntary').length;
  const involuntary = leavers.filter(
    (p) => p.leaveKind === 'involuntary',
  ).length;
  const early = leavers.filter(
    (p) => monthsBetween(p.start!, p.end!) < 12,
  ).length;

  const departments = new Map<string, { id: string | null; name: string }>();
  for (const p of people) {
    if (counts(p))
      departments.set(p.departmentId ?? '', {
        id: p.departmentId,
        name: p.department ?? NO_DEPARTMENT,
      });
  }
  const byDepartmentRows = [...departments.values()]
    .map((d) => {
      const members = people.filter((p) => (p.departmentId ?? null) === d.id);
      const avg = averageHeadcount(members, months);
      const left = members.filter((p) => leftBetween(p, from, today)).length;
      return {
        id: d.id,
        name: d.name,
        averageHeadcount: round1(avg),
        leavers: left,
        rate: rate(left, avg),
      };
    })
    .filter((d) => d.averageHeadcount > 0 || d.leavers > 0)
    .sort(
      (a, b) =>
        b.rate - a.rate ||
        b.leavers - a.leavers ||
        a.name.localeCompare(b.name),
    );

  return {
    from,
    to: today,
    averageHeadcount: round1(average),
    leavers: leavers.length,
    rate: rate(leavers.length, average),
    voluntary,
    voluntaryRate: rate(voluntary, average),
    involuntary,
    involuntaryRate: rate(involuntary, average),
    other: leavers.length - voluntary - involuntary,
    /** Left within their first year. */
    earlyLeavers: early,
    byMonth: months.map((month) => {
      const startCount = headcountOn(people, addDays(month.from, -1));
      const endCount = headcountOn(people, month.to);
      const left = people.filter((p) =>
        leftBetween(p, month.from, month.to),
      ).length;
      return {
        month: month.key,
        leavers: left,
        rate: rate(left, (startCount + endCount) / 2),
      };
    }),
    byDepartment: byDepartmentRows,
    byReason: tally(
      leavers,
      (p) => ({ id: p.reason, name: p.reason }),
      'Not recorded',
    ),
  };
}

export const TENURE_BUCKETS = [
  { key: 'under-6m', label: 'Under 6 months', min: 0, max: 6 },
  { key: '6-12m', label: '6 to 12 months', min: 6, max: 12 },
  { key: '1-2y', label: '1 to 2 years', min: 12, max: 24 },
  { key: '2-5y', label: '2 to 5 years', min: 24, max: 60 },
  { key: '5-10y', label: '5 to 10 years', min: 60, max: 120 },
  { key: '10y', label: '10 years or more', min: 120, max: Infinity },
] as const;

export function tenureReport(people: PersonRow[], today: string) {
  const current = people
    .filter((p) => employedOn(p, today))
    .map((p) => ({ ...p, months: monthsBetween(p.start!, today) }))
    .sort(
      (a, b) =>
        a.start!.localeCompare(b.start!) || a.name.localeCompare(b.name),
    );
  const months = current.map((p) => p.months).sort((a, b) => a - b);
  const mid = Math.floor(months.length / 2);
  const median = !months.length
    ? 0
    : months.length % 2
      ? months[mid]
      : (months[mid - 1] + months[mid]) / 2;

  const departments = new Map<
    string,
    { id: string | null; name: string; people: number; total: number }
  >();
  for (const p of current) {
    const k = p.departmentId ?? '';
    const hit = departments.get(k) ?? {
      id: p.departmentId,
      name: p.department ?? NO_DEPARTMENT,
      people: 0,
      total: 0,
    };
    hit.people += 1;
    hit.total += p.months;
    departments.set(k, hit);
  }

  return {
    asOf: today,
    total: current.length,
    averageMonths: current.length
      ? round1(months.reduce((a, b) => a + b, 0) / current.length)
      : 0,
    medianMonths: median,
    buckets: TENURE_BUCKETS.map((b) => ({
      key: b.key,
      label: b.label,
      count: current.filter((p) => p.months >= b.min && p.months < b.max)
        .length,
    })),
    byDepartment: [...departments.values()]
      .map((d) => ({
        id: d.id,
        name: d.name,
        people: d.people,
        averageMonths: round1(d.total / d.people),
      }))
      .sort(
        (a, b) =>
          b.averageMonths - a.averageMonths || a.name.localeCompare(b.name),
      ),
    people: current.map((p) => ({
      employeeId: p.id,
      name: p.name,
      department: p.department,
      jobRole: p.jobRole,
      location: p.location,
      startDate: p.start!,
      months: p.months,
    })),
  };
}
