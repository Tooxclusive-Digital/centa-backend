import { COURSES } from './content';
import type { Draw, Picture } from './content/draw';
import {
  findLesson,
  editionOf,
  markedQuestions,
  ruleFields,
  ruleParts,
  rulesFilled,
  slidesOf,
} from './lessons';

const lessons = COURSES.flatMap((course) =>
  course.lessons.map((lesson) => ({ course, lesson })),
);

/** Every number put on a picture. */
function marksIn(picture: Picture) {
  const marks: number[] = [];
  JSON.stringify(picture, (key, value: unknown) => {
    if (key === 'mark' && typeof value === 'number') marks.push(value);
    return value;
  });
  return marks;
}

const tablesIn = (picture: Picture) => {
  const found: [cols: number, rows: unknown[][]][] = [];
  const look = (parts: Draw[]) =>
    parts.forEach((part) => {
      if (part.is === 'table') found.push([part.cols.length, part.rows]);
      if (part.is === 'card') look(part.body);
      if (part.is === 'split') look([...part.left, ...part.right]);
    });
  look(picture.body);
  return found;
};

describe('course content', () => {
  it('has the four SalesCenta courses and two on customer service, 69 lessons in all', () => {
    expect(
      COURSES.map((course) => [course.slug, course.lessons.length]),
    ).toEqual([
      ['salescenta-sales', 13],
      ['salescenta-till', 9],
      ['salescenta-sales-lead', 9],
      ['salescenta-inventory', 13],
      ['customer-service-essentials', 14],
      ['customer-service-difficult', 11],
    ]);
  });

  it('has a lesson whose picture stands for each course', () => {
    for (const course of COURSES) {
      expect(findLesson(course, course.sample)).toBeDefined();
    }
  });

  it('gives every lesson its own code', () => {
    const codes = lessons.map(({ lesson }) => lesson.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it.each(lessons.map(({ lesson }) => [lesson.code, lesson] as const))(
    '%s is complete',
    (_code, lesson) => {
      expect(lesson.slides.length).toBeGreaterThanOrEqual(2);
      expect(lesson.facts).toHaveLength(4);
      if (lesson.flow) expect(lesson.flow.stages).toContain(lesson.flow.to);
      if (lesson.beforeNote) expect(lesson.before?.length).toBeTruthy();
      expect([2, 3]).toContain(lesson.questions.length);
      // Short enough to say out loud, and to fill a slide.
      if (lesson.remember) {
        expect(lesson.remember.rule.length).toBeLessThanOrEqual(50);
        expect(lesson.remember.turn.length).toBeLessThanOrEqual(150);
      }
      for (const question of lesson.questions) {
        expect(new Set(question.options).size).toBe(3);
        expect(question.why).toBeTruthy();
        expect(question.hint).toBeTruthy();
      }
      // Every blank is well formed, with a key used once.
      const keys = ruleFields(lesson).map((field) => field.key);
      expect(new Set(keys).size).toBe(keys.length);
      if (lesson.rules) expect(keys.length).toBeGreaterThan(0);
      for (const line of lesson.rules ?? []) {
        const words = ruleParts(line)
          .map((part) => ('text' in part ? part.text : ''))
          .join('');
        expect(words).not.toMatch(/[{}|]/);
      }
      for (const slide of lesson.slides) {
        const { points, tip = '', careful = '', picture } = slide;
        expect(points.length).toBeGreaterThanOrEqual(2);
        expect(points.length).toBeLessThanOrEqual(6);
        for (const words of [...points, tip, careful]) {
          expect(words.length).toBeLessThanOrEqual(230);
          expect((words.match(/\*\*/g) ?? []).length % 2).toBe(0);
        }
        // One slide, one screenful: it has to fit beside the picture.
        const length = [...points, tip, careful].join('').length;
        expect([slide.title, length <= 760]).toEqual([slide.title, true]);
        // The numbers on the picture are the numbers of the points.
        const marks = marksIn(picture);
        expect([slide.title, marks.length > 0]).toEqual([slide.title, true]);
        for (const mark of marks) {
          expect(mark).toBeGreaterThanOrEqual(1);
          expect(mark).toBeLessThanOrEqual(points.length);
        }
        expect(picture.alt).toBeTruthy();
        for (const [cols, rows] of tablesIn(picture)) {
          for (const row of rows) expect(row).toHaveLength(cols);
        }
      }
    },
  );

  it('does not always put the right answer in the same place', () => {
    const places = lessons.flatMap(({ lesson }) =>
      markedQuestions(lesson).map((question) => question.right),
    );
    for (const place of [0, 1, 2]) {
      const share = places.filter((p) => p === place).length / places.length;
      expect(share).toBeGreaterThan(0.2);
      expect(share).toBeLessThan(0.5);
    }
  });

  it('marks the right answer after mixing', () => {
    for (const { lesson } of lessons) {
      markedQuestions(lesson).forEach((question, i) => {
        expect(question.options[question.right]).toBe(
          lesson.questions[i].options[0],
        );
      });
    }
  });
});

describe('company rules', () => {
  const lesson = lessons.find((l) => l.lesson.code === 'S-06')!.lesson;

  it('cuts a rule into words and blanks', () => {
    expect(ruleParts(lesson.rules![0], { limit: ' 500,000 ' })).toEqual([
      { text: 'Transfers above ₦' },
      {
        key: 'limit',
        label: 'Transfers that need a check',
        example: '500,000',
        value: '500,000',
      },
      { text: ' are checked by ' },
      {
        key: 'checker',
        label: 'Who checks large transfers',
        example: 'Sales Lead',
        value: null,
      },
      { text: ' before they are recorded.' },
    ]);
  });

  it('knows when every blank is filled', () => {
    const some = { limit: '500,000', checker: 'Sales Lead' };
    expect(rulesFilled(lesson, some)).toBe(false);
    expect(rulesFilled(lesson, { ...some, matcher: '  ' })).toBe(false);
    expect(rulesFilled(lesson, { ...some, matcher: 'Finance' })).toBe(true);
  });

  it('puts the slides in order, with the rules last', () => {
    expect(slidesOf(lesson).map((slide) => slide.kind)).toEqual([
      'intro',
      'before',
      'step',
      'step',
      'step',
      'never',
      'trouble',
      'rules',
    ]);
  });

  it('gives a new edition when the rules change', () => {
    expect(editionOf(lesson)).toBe('1.0');
    expect(editionOf(lesson, 2)).toBe('1.2');
    expect(editionOf({ ...lesson, version: 3 }, 2)).toBe('3.2');
  });
});
