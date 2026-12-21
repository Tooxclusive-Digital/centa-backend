import { COURSES } from '../../../courses';
import { addDays, dayLabel, progressOf } from './progress';

const course = { ...COURSES[0], lessons: COURSES[0].lessons.slice(0, 3) };
const [a, b, c] = course.lessons.map((lesson) => lesson.code);
const now = '2026-12-21';

const state = (over: object = {}) => ({
  dueOn: '2027-01-04',
  completedAt: null,
  askAgain: true,
  ...over,
});
const run = (
  editions: [string, string][],
  over: object = {},
  rules: [string, number][] = [],
  started = false,
) =>
  progressOf(
    course,
    state(over),
    new Map(editions),
    new Map(rules),
    started,
    now,
  );

describe('progressOf', () => {
  it('starts at the first lesson', () => {
    expect(run([])).toEqual({
      status: 'not_started',
      done: [],
      changed: [],
      next: a,
      total: 3,
    });
    expect(run([], {}, [], true).status).toBe('in_progress');
  });

  it('goes to the first lesson not done, whatever the order', () => {
    const progress = run([[b, '1.0']]);
    expect(progress).toMatchObject({ status: 'in_progress', next: a });
    expect(progress.done).toEqual([b]);
  });

  it('is late the day after it was due, not on the day', () => {
    expect(run([], { dueOn: now }).status).toBe('not_started');
    expect(run([], { dueOn: '2026-12-20' }).status).toBe('late');
  });

  it('is never late without a date, as when they picked it themselves', () => {
    expect(run([], { dueOn: null }).status).toBe('not_started');
    expect(run([[a, '1.0']], { dueOn: null }).status).toBe('in_progress');
  });

  const all: [string, string][] = [
    [a, '1.0'],
    [b, '1.0'],
    [c, '1.0'],
  ];

  it('is finished when every lesson is done, even after the date', () => {
    expect(run(all, { dueOn: '2026-12-01' })).toMatchObject({
      status: 'finished',
      next: null,
    });
  });

  it('asks again for a lesson whose rules changed, and is never late', () => {
    const over = { completedAt: new Date(), dueOn: '2026-12-01' };
    expect(run(all, over, [[b, 1]])).toMatchObject({
      status: 'changed',
      changed: [b],
      next: b,
    });
    expect(run([all[0], [b, '1.1'], all[2]], over, [[b, 1]])).toMatchObject({
      status: 'finished',
    });
  });

  it('leaves it done when the company chose not to ask again', () => {
    expect(
      run(all, { completedAt: new Date(), askAgain: false }, [[b, 1]]),
    ).toMatchObject({ status: 'finished', changed: [] });
  });
});

it('adds days across months and years', () => {
  expect(addDays('2026-12-21', 14)).toBe('2027-01-04');
  expect(addDays('2027-01-04', -14)).toBe('2026-12-21');
});

it('names the year only when it is another one', () => {
  expect(dayLabel('2026-12-24', now)).toBe('24 December');
  expect(dayLabel('2027-01-04', now)).toBe('4 January 2027');
});
