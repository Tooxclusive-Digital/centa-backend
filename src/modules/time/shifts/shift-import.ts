import { WeekDay } from './dto/create-shift.dto';

const DAYS = Object.values(WeekDay) as string[];

/** "true", "yes", "y" or "1" (any case) is yes; anything else, "false" included, is no. */
export function isYes(value: unknown): boolean {
  return ['true', 'yes', 'y', '1'].includes(
    String(value ?? '')
      .trim()
      .toLowerCase(),
  );
}

/**
 * A shift's working days from a spreadsheet cell: "Monday, Tuesday" (or
 * Mon/Tue, separated by commas, semicolons or slashes), or a JSON list such
 * as ["monday","tuesday"]. Returns null when a day isn't recognised.
 */
export function parseWorkingDays(raw: unknown): WeekDay[] | null {
  let parts: unknown[];
  if (Array.isArray(raw)) {
    parts = raw;
  } else {
    const text = String(raw ?? '').trim();
    if (!text) return null;
    if (text.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(text);
        if (!Array.isArray(parsed)) return null;
        parts = parsed;
      } catch {
        return null;
      }
    } else {
      parts = text.split(/[,;/|]/);
    }
  }
  const days: WeekDay[] = [];
  for (const part of parts) {
    const word = String(part).trim().toLowerCase();
    if (!word) continue;
    const day = DAYS.find(
      (d) => d === word || (word.length >= 3 && d.startsWith(word)),
    );
    if (!day) return null;
    if (!days.includes(day as WeekDay)) days.push(day as WeekDay);
  }
  return days.length ? days : null;
}
