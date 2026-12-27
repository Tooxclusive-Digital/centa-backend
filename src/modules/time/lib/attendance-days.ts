import { eachDayOfInterval, format, parseISO } from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

/**
 * A wall-clock time on a given day in the company's timezone, as an instant.
 * Accepts "HH:mm" (settings) and "HH:mm:ss" (the shifts table).
 */
export function zonedTimeOn(dayKey: string, time: string, tz: string): Date {
  const withSeconds = time.length === 5 ? `${time}:00` : time;
  return fromZonedTime(`${dayKey}T${withSeconds}`, tz);
}

/** The yyyy-MM-dd so many days after another. */
export function addDaysKey(dayKey: string, days: number): string {
  const day = new Date(`${dayKey}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

/** 22:00 to 06:00 ends the next day. So does 08:00 to 08:00: a 24-hour shift. */
export function endsNextDay(startTime: string, endTime: string): boolean {
  return endTime.slice(0, 5) <= startTime.slice(0, 5);
}

/** When a shift that starts on a day begins and ends. */
export function shiftOn(
  dayKey: string,
  startTime: string,
  endTime: string,
  tz: string,
): { start: Date; end: Date } {
  const lastDay = endsNextDay(startTime, endTime)
    ? addDaysKey(dayKey, 1)
    : dayKey;
  return {
    start: zonedTimeOn(dayKey, startTime, tz),
    end: zonedTimeOn(lastDay, endTime, tz),
  };
}

/** The day a clock-in counts on: the one it was for, else its own. */
export function workDayOf(
  record: { clockIn: Date | string; workDate?: string | null },
  tz: string,
): string {
  return (
    record.workDate ??
    formatInTimeZone(new Date(record.clockIn), tz, 'yyyy-MM-dd')
  );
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
