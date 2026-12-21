import type { Picture } from './content/draw';
import type { CourseSource, LessonSource } from './content/types';

/** What a company wrote in a lesson's blanks, by key. */
export type RuleValues = Record<string, string>;

export type RuleField = { key: string; label: string; example: string };

/** A piece of a rule: our words, or a blank with what the company wrote. */
export type RulePart =
  | { text: string }
  | (RuleField & { value: string | null });

export type Slide =
  | {
      kind: 'intro';
      title: string;
      text: string;
      when: string;
      facts: { label: string; value: string }[];
      flow: { stages: string[]; to: string } | null;
      picture: Picture;
    }
  | {
      kind: 'before';
      items: string[];
      note: { title: string; text: string } | null;
    }
  | {
      kind: 'step';
      /** Its place among the steps. */
      step: number;
      steps: number;
      title: string;
      points: string[];
      picture: Picture;
      tip: string | null;
      careful: string | null;
    }
  | { kind: 'never'; items: string[] }
  | { kind: 'trouble'; items: { problem: string; fix: string }[] }
  | { kind: 'remember'; rule: string; turn: string }
  | { kind: 'rules'; lines: RulePart[][]; missing: boolean };

export type Question = {
  id: string;
  ask: string;
  options: string[];
};

/** With the answer: for HR's preview, and to mark someone's choice. */
export type MarkedQuestion = Question & {
  right: number;
  why: string;
  hint: string;
};

const BLANK = /\{([a-z0-9_]+)\|([^|{}]+)\|([^|{}]+)\}/g;

export const findLesson = (course: CourseSource, code: string) =>
  course.lessons.find((lesson) => lesson.code === code) ?? null;

/** One rule, cut into our words and the company's blanks. */
export function ruleParts(line: string, values: RuleValues = {}): RulePart[] {
  const parts: RulePart[] = [];
  let from = 0;
  for (const match of line.matchAll(BLANK)) {
    if (match.index > from) parts.push({ text: line.slice(from, match.index) });
    const [whole, key, label, example] = match;
    parts.push({ key, label, example, value: values[key]?.trim() || null });
    from = match.index + whole.length;
  }
  if (from < line.length) parts.push({ text: line.slice(from) });
  return parts;
}

/** The blanks in a lesson, in reading order. */
export const ruleFields = (lesson: LessonSource): RuleField[] =>
  (lesson.rules ?? []).flatMap((line) =>
    ruleParts(line).flatMap((part) =>
      'key' in part
        ? [{ key: part.key, label: part.label, example: part.example }]
        : [],
    ),
  );

/** Whether the company has filled in every blank. True when there are none. */
export const rulesFilled = (lesson: LessonSource, values: RuleValues = {}) =>
  ruleFields(lesson).every((field) => !!values[field.key]?.trim());

/** A lesson as people take it, with their company's rules in it. */
export function slidesOf(
  lesson: LessonSource,
  values: RuleValues = {},
): Slide[] {
  const slides: Slide[] = [
    {
      kind: 'intro',
      title: lesson.title,
      text: lesson.aim,
      when: lesson.when,
      facts: lesson.facts.map(([label, value]) => ({ label, value })),
      flow: lesson.flow ?? null,
      picture: lesson.slides[0].picture,
    },
  ];
  if (lesson.before?.length) {
    slides.push({
      kind: 'before',
      items: lesson.before,
      note: lesson.beforeNote ?? null,
    });
  }
  lesson.slides.forEach((slide, i) =>
    slides.push({
      kind: 'step',
      step: i + 1,
      steps: lesson.slides.length,
      title: slide.title,
      points: slide.points,
      picture: slide.picture,
      tip: slide.tip ?? null,
      careful: slide.careful ?? null,
    }),
  );
  if (lesson.never?.length) slides.push({ kind: 'never', items: lesson.never });
  if (lesson.trouble?.length) {
    slides.push({
      kind: 'trouble',
      items: lesson.trouble.map(([problem, fix]) => ({ problem, fix })),
    });
  }
  if (lesson.remember) slides.push({ kind: 'remember', ...lesson.remember });
  if (lesson.rules?.length) {
    slides.push({
      kind: 'rules',
      lines: lesson.rules.map((line) => ruleParts(line, values)),
      missing: !rulesFilled(lesson, values),
    });
  }
  return slides;
}

/** The same mixed-up order every time, so a question never changes shape. */
function mixedOrder(seed: string, length: number) {
  let state = 2166136261;
  for (const char of seed) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
  }
  const order = Array.from({ length }, (_, i) => i);
  for (let i = length - 1; i > 0; i--) {
    // xorshift, seeded by the question's id.
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const j = (state >>> 0) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export const questionId = (code: string, index: number) =>
  `${code}.${index + 1}`;

/** A lesson's questions with the answers mixed in. Not for people taking it. */
export const markedQuestions = (lesson: LessonSource): MarkedQuestion[] =>
  lesson.questions.map((question, index) => {
    const id = questionId(lesson.code, index);
    const order = mixedOrder(id, question.options.length);
    return {
      id,
      ask: question.ask,
      options: order.map((from) => question.options[from]),
      right: order.indexOf(0),
      why: question.why,
      hint: question.hint,
    };
  });

/**
 * Which edition of a lesson someone did: ours, then the company's rules. It
 * changes when either does.
 */
export const editionOf = (lesson: LessonSource, rulesVersion = 0) =>
  `${lesson.version ?? 1}.${rulesVersion}`;
