import type { CourseSource } from './content/types';
import { editionOf } from './lessons';

/**
 * finished: every lesson done. changed: finished before, but a lesson has
 * changed or been added since. The rest haven't finished yet.
 */
export type LearningStatus =
  | 'finished'
  | 'changed'
  | 'late'
  | 'in_progress'
  | 'not_started';

export type EnrolmentState = {
  /** Empty for a course they picked themselves. */
  dueOn: string | null;
  completedAt: Date | null;
  askAgain: boolean;
};

/** Whether someone picked a course themselves, rather than being given it. */
export const isSelfAssigned = (enrolment: { dueOn: string | null }) =>
  enrolment.dueOn === null;

/** Dates are YYYY-MM-DD in UTC, as the daily jobs use. */
export const today = () => new Date().toISOString().slice(0, 10);

export function addDays(date: string, days: number) {
  const at = new Date(`${date}T00:00:00Z`);
  at.setUTCDate(at.getUTCDate() + days);
  return at.toISOString().slice(0, 10);
}

/** "4 January", or "4 January 2027" in another year. */
export function dayLabel(date: string, now = today()) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    ...(date.slice(0, 4) === now.slice(0, 4) ? {} : { year: 'numeric' }),
    timeZone: 'UTC',
  });
}

/**
 * How far someone is through a course.
 *
 * @param editions lessons they've finished, and the edition of each
 * @param rules the version of the company's rules, by lesson
 * @param started whether they've answered anything yet
 */
export function progressOf(
  course: CourseSource,
  enrolment: EnrolmentState,
  editions: ReadonlyMap<string, string>,
  rules: ReadonlyMap<string, number>,
  started = false,
  now = today(),
) {
  const done: string[] = [];
  const changed: string[] = [];
  let next: string | null = null;
  for (const lesson of course.lessons) {
    const edition = editions.get(lesson.code);
    const current = editionOf(lesson, rules.get(lesson.code));
    if (edition && (!enrolment.askAgain || edition === current)) {
      done.push(lesson.code);
      continue;
    }
    if (edition) changed.push(lesson.code);
    next ??= lesson.code;
  }

  const status: LearningStatus = !next
    ? 'finished'
    : enrolment.completedAt
      ? 'changed'
      : enrolment.dueOn && now > enrolment.dueOn
        ? 'late'
        : editions.size || started
          ? 'in_progress'
          : 'not_started';

  return { status, done, changed, next, total: course.lessons.length };
}
