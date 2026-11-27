/** One of the person's shifts in the range being set. */
export type ExistingShift = {
  id: string;
  shiftDate: string;
  shiftId: string | null;
};

export type WorkingDaysRequest = {
  shiftId: string;
  /** Days of the week they work: 0 is Sunday, 6 Saturday. */
  weekdays: number[];
  /** The first day to set, "yyyy-mm-dd". */
  weekStart: string;
  /** How many weeks from weekStart. */
  weeks: number;
};

/** Every date in the range, "yyyy-mm-dd", with its day of the week. */
export function datesInRange(weekStart: string, weeks: number) {
  const start = new Date(`${weekStart}T00:00:00Z`);
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const day = new Date(start.getTime() + i * 86_400_000);
    return { date: day.toISOString().slice(0, 10), weekday: day.getUTCDay() };
  });
}

/**
 * What to change so the person works the ticked days, on this shift, for
 * the range: add the ticked days they're not on, move ticked days that are
 * on another shift, and take them off the days that aren't ticked.
 */
export function planWorkingDays(
  existing: ExistingShift[],
  request: WorkingDaysRequest,
) {
  const working = new Set(request.weekdays);
  const byDate = new Map<string, ExistingShift[]>();
  for (const shift of existing) {
    const date = shift.shiftDate.slice(0, 10);
    byDate.set(date, [...(byDate.get(date) ?? []), shift]);
  }

  const add: string[] = [];
  const move: string[] = [];
  const remove: string[] = [];
  for (const { date, weekday } of datesInRange(
    request.weekStart,
    request.weeks,
  )) {
    const onDay = byDate.get(date) ?? [];
    if (!working.has(weekday)) {
      remove.push(...onDay.map((shift) => shift.id));
      continue;
    }
    if (onDay.length === 0) {
      add.push(date);
      continue;
    }
    // Keep one shift on the day, on the chosen shift; drop any extras.
    const [keep, ...extra] = onDay;
    if (keep.shiftId !== request.shiftId) move.push(keep.id);
    remove.push(...extra.map((shift) => shift.id));
  }
  return { add, move, remove };
}
