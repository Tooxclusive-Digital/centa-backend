import Decimal from 'decimal.js';
import { isLeaver } from 'src/modules/core/employees/employment-status';

export type Leaving = {
  employmentStatus: string;
  /** Their last day, saved when they left (yyyy-mm-dd). */
  endDate: string | null;
  /** The last day on a confirmed offboarding that hasn't happened yet. */
  offboardingDate: string | null;
};

/**
 * Where someone stands in a pay month: `staying` right through it, `leaving`
 * in it (their final pay), or `left` before it, so there's nothing to pay.
 * `payDate` is any date in the month, as yyyy-mm-dd.
 */
export function leavingIn(
  person: Leaving,
  payDate: string,
): { is: 'staying' | 'left' } | { is: 'leaving'; lastDay: string } {
  const hasLeft = isLeaver(person.employmentStatus);
  // An end date on someone who still works here is from before they came back.
  const lastDay = person.offboardingDate ?? (hasLeft ? person.endDate : null);
  // Former staff with no last day were added as former staff.
  if (!lastDay) return { is: hasLeft ? 'left' : 'staying' };

  const month = payDate.slice(0, 7);
  if (lastDay.slice(0, 7) < month) return { is: 'left' };
  if (lastDay.slice(0, 7) > month) return { is: 'staying' };
  return { is: 'leaving', lastDay: lastDay.slice(0, 10) };
}

const day = (date: string) => new Date(`${date}T00:00:00Z`);

/** Days from one date to another, both counted; weekdays only if asked. */
function daysBetween(from: string, to: string, weekdaysOnly: boolean) {
  let count = 0;
  const end = day(to);
  for (const d = day(from); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
    if (!weekdaysOnly || !weekend) count++;
  }
  return count;
}

/**
 * How much of a month's pay someone gets when they start or leave during it,
 * from 0 to 1. `from` and `to` are their first and last days in the month.
 */
export function shareOfMonth({
  payDate,
  from,
  to,
  method,
}: {
  payDate: string;
  from?: string | null;
  to?: string | null;
  method?: string | null;
}): Decimal {
  const [year, month] = payDate.split('-').map(Number);
  const first = `${payDate.slice(0, 7)}-01`;
  const last = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  const weekdaysOnly = method === 'working_days';
  return new Decimal(daysBetween(from ?? first, to ?? last, weekdaysOnly)).div(
    daysBetween(first, last, weekdaysOnly),
  );
}
