import { COURSES } from '../../../courses';
import type { CourseSource } from './content/types';
import { courseProblems } from './course-checks';
import {
  findLesson,
  editionOf,
  markedQuestions,
  ruleParts,
  rulesFilled,
  slidesOf,
} from './lessons';

const lessons = COURSES.flatMap((course) =>
  course.lessons.map((lesson) => ({ course, lesson })),
);

/** As the app reads it back from the database. */
const stored = (course: CourseSource) =>
  JSON.parse(JSON.stringify(course)) as CourseSource;

describe('course content', () => {
  it('has twenty-eight courses, 242 lessons in all, in library order', () => {
    expect(
      COURSES.map((course) => [course.slug, course.lessons.length]),
    ).toEqual([
      ['salescenta-sales', 13],
      ['salescenta-till', 9],
      ['salescenta-sales-lead', 9],
      ['salescenta-inventory', 13],
      ['customer-service-essentials', 14],
      ['customer-service-difficult', 11],
      ['customer-service-leading', 7],
      ['professional-communication', 8],
      ['new-manager-essentials', 8],
      ['respect-at-work', 8],
      ['data-protection', 8],
      ['fraud-theft-and-cash', 8],
      ['health-and-safety', 8],
      ['using-centa-hr', 9],
      ['hiring-and-interviewing', 8],
      ['onboarding-new-starters', 7],
      ['discipline-and-grievances', 8],
      ['payroll-compliance', 8],
      ['selling-in-store', 8],
      ['wellbeing-and-stress', 7],
      ['road-safety', 8],
      ['food-hygiene', 7],
      ['money-laundering', 8],
      ['cyber-safety', 8],
      ['using-ai-at-work', 8],
      ['everyday-computer-skills', 8],
      ['money-basics-for-managers', 8],
      ['hotel-and-restaurant-service', 8],
    ]);
    expect(lessons).toHaveLength(242);
  });

  it.each(COURSES.map((course) => [course.slug, course] as const))(
    '%s is fit to publish',
    (_slug, course) => {
      expect(courseProblems(stored(course))).toEqual([]);
      expect(findLesson(course, course.sample)).toBeDefined();
    },
  );

  it('gives every lesson its own code, across every course', () => {
    const codes = lessons.map(({ lesson }) => lesson.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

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

describe('course checks', () => {
  // What the app runs on every course it reads, so a row edited by hand
  // can't put a broken lesson in front of anyone.
  it('says what is wrong, lesson by lesson', () => {
    const course = stored(COURSES[1]);
    const [first, second, third, fourth] = course.lessons;
    Object.assign(course, { colour: 'pink', sample: 'T-99' });
    second.code = first.code;
    first.questions[0].options = ['Yes', 'Yes', 'No'];
    first.slides[0].points = ['Only one'];
    third.slides[0].picture.body.push({ is: 'video', mark: 9 } as never);
    fourth.remember = { rule: 'x'.repeat(51), turn: 'Try it.' };
    expect(courseProblems(course)).toEqual([
      'Its colour must be one of teal, blue, plum, green, clay, indigo.',
      'Its sample, T-99, isn’t one of its lessons.',
      'Two lessons are T-01.',
      'T-01: Question 1 needs three different answers, the right one first.',
      'T-01: “Set up the till”: It needs two to six points.',
      'T-03: “Change the cart”: Its picture has a 9, but there are 4 points.',
      'T-03: “Change the cart”: Its picture has a part the dashboard can’t draw: video.',
      'T-04: What to remember must be 50 letters at most.',
    ]);
  });

  it('takes anything, as a row may not be a course at all', () => {
    expect(courseProblems(null)).toEqual(['It isn’t a course.']);
    expect(courseProblems('text')).toEqual(['It isn’t a course.']);
    expect(courseProblems({ slug: 'some-course', lessons: [null] })).toContain(
      'Lesson 1 isn’t a lesson.',
    );
    const course = stored(COURSES[1]);
    (course.lessons[0] as { slides: unknown }).slides = [null, null];
    expect(courseProblems(course)).toEqual([
      'It isn’t a course: something it needs is missing.',
    ]);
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
