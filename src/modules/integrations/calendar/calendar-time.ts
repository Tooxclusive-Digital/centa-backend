/** YYYY-MM-DD plus n days, as calendar dates (no time zone drift). */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const out = new Date(Date.UTC(y, m - 1, d + days));
  return out.toISOString().slice(0, 10);
}

/** A date as YYYY-MM-DD, from a Date or a date/timestamp string. */
export function isoDate(value: Date | string): string {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }
  return new Date(value).toISOString().slice(0, 10);
}

/**
 * The local wall-clock span of an all-day entry, for providers that need
 * times (Google's out-of-office): whole days, or a morning or afternoon on
 * a single day.
 */
export function localSpan(allDay: {
  startDate: string;
  endDate: string;
  partOfDay?: 'AM' | 'PM' | null;
}): { start: string; end: string } {
  if (allDay.partOfDay === 'AM') {
    return {
      start: `${allDay.startDate}T00:00:00`,
      end: `${allDay.startDate}T12:00:00`,
    };
  }
  if (allDay.partOfDay === 'PM') {
    return {
      start: `${allDay.startDate}T12:00:00`,
      end: `${addDays(allDay.startDate, 1)}T00:00:00`,
    };
  }
  return {
    start: `${allDay.startDate}T00:00:00`,
    end: `${addDays(allDay.endDate, 1)}T00:00:00`,
  };
}
