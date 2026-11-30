/**
 * The UTC instant of a wall-clock time in a time zone, e.g.
 * ("2026-12-01T12:00:00", "Africa/Lagos") → 2026-12-01T11:00:00Z.
 */
export function zonedToUtc(local: string, timeZone: string): Date {
  const asUtc = new Date(`${local}Z`);
  const offset = offsetMinutes(asUtc, timeZone);
  const first = new Date(asUtc.getTime() - offset * 60_000);
  // Across a daylight-saving change the offset differs; one more pass fixes it.
  const second = offsetMinutes(first, timeZone);
  return second === offset
    ? first
    : new Date(asUtc.getTime() - second * 60_000);
}

/** The zone's offset from UTC, in minutes, at that instant. */
export function offsetMinutes(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(at);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const wall = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return Math.round((wall - at.getTime()) / 60_000);
}
