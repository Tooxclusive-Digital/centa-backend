import type { Draw, Picture } from './content/draw';
import { COURSE_COLOURS, type CourseSource } from './content/types';
import { ruleFields, ruleParts } from './lessons';

/**
 * Everything wrong with a course, in words; none when it's fit to publish.
 * `npm run course:sql` runs it before writing a course's SQL, and the app
 * runs it again on what it reads back, so a hand-edited row can't put a
 * broken lesson in front of anyone. It takes anything, as a row may not
 * even be a course.
 */
export function courseProblems(course: unknown): string[] {
  try {
    return check(course as CourseSource);
  } catch {
    // Something we expected to be there wasn't, deep enough to throw.
    return ['It isn’t a course: something it needs is missing.'];
  }
}

/** Every kind of part a picture can have. The dashboard draws each one. */
const PARTS = [
  'head',
  'tabs',
  'chips',
  'search',
  'table',
  'fields',
  'facts',
  'lines',
  'buttons',
  'pick',
  'choices',
  'checks',
  'file',
  'stats',
  'bars',
  'chat',
  'note',
  'tiles',
  'card',
  'split',
] as const satisfies readonly Draw['is'][];
// A new kind of part has to be added above as well.
const _everyPart: Exclude<Draw['is'], (typeof PARTS)[number]> extends never
  ? true
  : never = true;

const GROUNDS: readonly Picture['on'][] = ['web', 'paper', 'phone', 'scene'];
const OVERS = ['dialog', 'panel', 'menu'];

/** The longest a lesson code can be, as the tables keep it. */
const CODE_LENGTH = 12;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

const isTexts = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every(isText);

const isPairs = (value: unknown) =>
  Array.isArray(value) &&
  value.every(
    (pair) => Array.isArray(pair) && pair.length === 2 && isTexts(pair),
  );

function check(course: CourseSource): string[] {
  if (!course || typeof course !== 'object') return ['It isn’t a course.'];
  const problems: string[] = [];
  const say = (problem: string) => problems.push(problem);

  if (
    !isText(course.slug) ||
    !SLUG.test(course.slug) ||
    course.slug.length > 60
  ) {
    say(
      'Its slug must be lower-case words joined by dashes, 60 letters at most.',
    );
  }
  for (const key of ['title', 'category', 'summary', 'audience'] as const) {
    if (!isText(course[key])) say(`It has no ${key}.`);
  }
  if (!COURSE_COLOURS.includes(course.colour)) {
    say(`Its colour must be one of ${COURSE_COLOURS.join(', ')}.`);
  }
  if (!isText(course.addedOn) || !DAY.test(course.addedOn)) {
    say('Its addedOn must be a day, like 2026-12-21.');
  }
  if (
    !Array.isArray(course.suggestedRoles) ||
    !course.suggestedRoles.every(isText)
  ) {
    say('Its suggestedRoles must be a list of job titles.');
  }
  if (!Array.isArray(course.lessons) || !course.lessons.length) {
    say('It has no lessons.');
    return problems;
  }

  const codes = course.lessons.map((lesson) => lesson?.code);
  if (!isText(course.sample) || !codes.includes(course.sample)) {
    say(`Its sample, ${course.sample}, isn’t one of its lessons.`);
  }
  const seen = new Set<string>();
  for (const code of codes.filter(isText)) {
    if (seen.has(code)) say(`Two lessons are ${code}.`);
    seen.add(code);
  }

  course.lessons.forEach((lesson, i) => {
    if (!lesson || typeof lesson !== 'object') {
      say(`Lesson ${i + 1} isn’t a lesson.`);
      return;
    }
    const code = isText(lesson.code) ? lesson.code : `Lesson ${i + 1}`;
    for (const problem of lessonProblems(lesson)) say(`${code}: ${problem}`);
  });
  return problems;
}

function lessonProblems(lesson: CourseSource['lessons'][number]): string[] {
  const problems: string[] = [];
  const say = (problem: string) => problems.push(problem);

  if (!isText(lesson.code) || lesson.code.length > CODE_LENGTH) {
    say(`It needs a code of ${CODE_LENGTH} letters at most.`);
  }
  for (const key of ['title', 'when', 'aim'] as const) {
    if (!isText(lesson[key])) say(`It has no ${key}.`);
  }
  if (!isPairs(lesson.facts) || lesson.facts.length !== 4) {
    say('It needs four facts, each a label and a value.');
  }
  if (
    lesson.flow &&
    !(
      isTexts(lesson.flow.stages) && lesson.flow.stages.includes(lesson.flow.to)
    )
  ) {
    say('Its flow leads to a stage that isn’t in it.');
  }
  if (lesson.before !== undefined && !isTexts(lesson.before)) {
    say('Its before must be a list.');
  }
  if (lesson.beforeNote && !lesson.before?.length) {
    say('It has a note beside what must be true first, but nothing there.');
  }
  if (lesson.never !== undefined && !isTexts(lesson.never)) {
    say('Its never must be a list.');
  }
  if (lesson.trouble !== undefined && !isPairs(lesson.trouble)) {
    say('Its trouble must be a list of a problem and its fix.');
  }
  if (
    lesson.version !== undefined &&
    !(Number.isInteger(lesson.version) && lesson.version > 0)
  ) {
    say('Its version must be a whole number.');
  }

  // Short enough to say out loud, and to fill a slide.
  if (lesson.remember) {
    const { rule, turn } = lesson.remember;
    if (!isText(rule) || rule.length > 50) {
      say('What to remember must be 50 letters at most.');
    }
    if (!isText(turn) || turn.length > 150) {
      say('What to try today must be 150 letters at most.');
    }
  }

  if (lesson.rules !== undefined) {
    if (!isTexts(lesson.rules)) {
      say('Its rules must be a list.');
    } else {
      // Every blank is well formed, with a key used once.
      const keys = ruleFields(lesson).map((field) => field.key);
      if (!keys.length) say('Its rules have no blanks.');
      if (new Set(keys).size !== keys.length) say('Two blanks share a key.');
      for (const line of lesson.rules) {
        const words = ruleParts(line)
          .map((part) => ('text' in part ? part.text : ''))
          .join('');
        if (/[{}|]/.test(words)) say(`A blank is badly written in: ${line}`);
      }
    }
  }

  if (
    !Array.isArray(lesson.questions) ||
    ![2, 3].includes(lesson.questions.length)
  ) {
    say('It needs two or three questions.');
  } else {
    lesson.questions.forEach((question, i) => {
      const which = `Question ${i + 1}`;
      if (!isText(question?.ask)) say(`${which} asks nothing.`);
      if (
        !isTexts(question?.options) ||
        question.options.length !== 3 ||
        new Set(question.options).size !== 3
      ) {
        say(`${which} needs three different answers, the right one first.`);
      }
      if (!isText(question?.why)) say(`${which} needs a why.`);
      if (!isText(question?.hint)) say(`${which} needs a hint.`);
    });
  }

  if (!Array.isArray(lesson.slides) || lesson.slides.length < 2) {
    say('It needs at least two slides.');
    return problems;
  }
  lesson.slides.forEach((slide, i) => {
    const name = isText(slide?.title) ? `“${slide.title}”` : `Slide ${i + 1}`;
    if (!isText(slide?.title)) say(`${name} needs a title.`);
    for (const problem of slideProblems(slide)) say(`${name}: ${problem}`);
  });
  return problems;
}

function slideProblems(
  slide: CourseSource['lessons'][number]['slides'][number],
) {
  const problems: string[] = [];
  const say = (problem: string) => problems.push(problem);
  const { points, tip = '', careful = '', picture } = slide;

  if (!isTexts(points) || points.length < 2 || points.length > 6) {
    say('It needs two to six points.');
    return problems;
  }
  if (typeof tip !== 'string' || typeof careful !== 'string') {
    say('Its tip and careful must be text.');
    return problems;
  }
  for (const words of [...points, tip, careful]) {
    if (words.length > 230) say(`This is over 230 letters: ${words}`);
    if ((words.match(/\*\*/g) ?? []).length % 2) {
      say(`Its stars don’t pair up: ${words}`);
    }
  }
  // One slide, one screenful: it has to fit beside the picture.
  if ([...points, tip, careful].join('').length > 760) {
    say('It has too much to read: 760 letters at most.');
  }

  if (!picture || typeof picture !== 'object' || !Array.isArray(picture.body)) {
    say('It has no picture.');
    return problems;
  }
  if (!GROUNDS.includes(picture.on))
    say(`Its picture can’t be on ${picture.on}.`);
  if (!isText(picture.alt))
    say('Its picture needs words for people who can’t see it.');

  // The numbers on the picture are the numbers of the points.
  const marks = marksIn(picture);
  if (!marks.length) say('Its picture has no numbers on it.');
  for (const mark of marks) {
    if (!Number.isInteger(mark) || mark < 1 || mark > points.length) {
      say(`Its picture has a ${mark}, but there are ${points.length} points.`);
    }
  }
  for (const part of partsIn(picture)) {
    if (
      typeof part.is === 'string' &&
      !(PARTS as readonly string[]).includes(part.is)
    ) {
      say(`Its picture has a part the dashboard can’t draw: ${part.is}.`);
    }
    if (typeof part.as === 'string' && !OVERS.includes(part.as)) {
      say(
        `Its picture has something open over it the dashboard can’t draw: ${part.as}.`,
      );
    }
    if (part.is === 'table') {
      const cols = Array.isArray(part.cols) ? part.cols.length : 0;
      const rows = Array.isArray(part.rows) ? part.rows : [];
      if (
        !cols ||
        rows.some((row) => !Array.isArray(row) || row.length !== cols)
      ) {
        say('A table in its picture has rows that don’t match its columns.');
      }
    }
  }
  return problems;
}

/** Every number put on a picture. */
function marksIn(picture: Picture) {
  const marks: unknown[] = [];
  JSON.stringify(picture, (key, value: unknown) => {
    if (key === 'mark') marks.push(value);
    return value;
  });
  return marks as number[];
}

type Part = { is?: unknown; as?: unknown; cols?: unknown; rows?: unknown[] };

/** Every part of a picture, however deep: in cards, splits and dialogs. */
function partsIn(picture: Picture) {
  const parts: Part[] = [];
  JSON.stringify(picture, (_key, value: unknown) => {
    if (
      value &&
      typeof value === 'object' &&
      ('is' in value || 'as' in value)
    ) {
      parts.push(value as Part);
    }
    return value;
  });
  return parts;
}
