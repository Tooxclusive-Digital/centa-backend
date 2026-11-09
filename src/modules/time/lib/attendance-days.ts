import { eachDayOfInterval, format, parseISO } from 'date-fns';
import { fromZonedTime } from 'date-fns-tz';

/**
 * A wall-clock time on a given day in the company's timezone, as an instant.
 * Accepts "HH:mm" (settings) and "HH:mm:ss" (the shifts table).
 */
export function zonedTimeOn(dayKey: string, time: string, tz: string): Date {
  const withSeconds = time.length === 5 ? `${time}:00` : time;
  return fromZonedTime(`${dayKey}T${withSeconds}`, tz);
}

/** Companies working seven days a week have no weekend. */
export function isWeekendKey(dayKey: string, workingDaysPerWeek = 5): boolean {
  if (workingDaysPerWeek >= 7) return false;
  const day = new Date(`${dayKey}T12:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

/** Every yyyy-MM-dd from one day to another, inclusive. */
export function dayKeysBetween(fromKey: string, toKey: string): string[] {
  if (fromKey > toKey) return [];
  return eachDayOfInterval({
    start: parseISO(fromKey),
    end: parseISO(toKey),
  }).map((d) => format(d, 'yyyy-MM-dd'));
}

/** Days people are expected to work: no weekends or holidays. */
export function workingDayKeys(
  fromKey: string,
  toKey: string,
  options: { holidays: Set<string>; workingDaysPerWeek: number },
): string[] {
  return dayKeysBetween(fromKey, toKey).filter(
    (key) =>
      !isWeekendKey(key, options.workingDaysPerWeek) &&
      !options.holidays.has(key),
  );
}
