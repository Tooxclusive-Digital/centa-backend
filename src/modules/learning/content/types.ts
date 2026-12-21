/**
 * Courses are written by Centa and ship with the code: there is no course
 * builder. A course is a list of short lessons, each a run of slides and two
 * or three questions. What a company adds is its own rules, in the blanks we leave.
 */

import type { Picture } from './draw';

/**
 * One step, on one slide: its points beside a picture of the screen. The
 * numbers on the picture are the numbers of the points.
 */
export type LessonSlide = {
  title: string;
  /** In order. Plain text; **two stars** mark a button or a word that matters. */
  points: string[];
  picture: Picture;
  /** Worth knowing, but not a step. */
  tip?: string;
  /** What goes wrong if they miss it. */
  careful?: string;
};

export type LessonQuestion = {
  ask: string;
  /** The right answer first. People see them in a fixed, mixed-up order. */
  options: [right: string, ...wrong: string[]];
  /** Why it's right, shown once they have it. */
  why: string;
  /** What they see after a wrong answer: a nudge, not the answer. */
  hint: string;
};

export type LessonSource = {
  /** Its number in the course, and its key everywhere. Never reused. */
  code: string;
  title: string;
  /** When someone needs it. */
  when: string;
  /** What it's for, in a sentence or two. */
  aim: string;
  /** Along the bottom of the first slide: who, where, how long, and so on. */
  facts: [label: string, value: string][];
  /** The stages this moves through, and the one it leads to. */
  flow?: { stages: string[]; to: string };
  /** What must be true first. */
  before?: string[];
  /** Beside it, the thing people get wrong. */
  beforeNote?: { title: string; text: string };
  slides: LessonSlide[];
  never?: string[];
  /** If something goes wrong: what happened, and what to do. */
  trouble?: [problem: string, fix: string][];
  /**
   * The company's own rules, with a blank for each thing it decides, as
   * {key|what it is|an example}. Keys are never reused within a lesson.
   */
  rules?: string[];
  /**
   * What to take away, on a slide of its own: a rule short enough to say out
   * loud, and something to try with it today.
   */
  remember?: { rule: string; turn: string };
  questions: LessonQuestion[];
  /**
   * Raise this when the lesson changes enough that people who have done it
   * should do it again. Leave it for typing mistakes.
   */
  version?: number;
};

export type CourseSource = {
  /** In links and in the database. Never changes. */
  slug: string;
  title: string;
  category: 'Sales' | 'Inventory' | 'Customer service';
  summary: string;
  /** Who it's written for, in words. */
  audience: string;
  /** Job titles it usually suits, to suggest when assigning. */
  suggestedRoles: string[];
  /** The ground its first slides sit on, so courses are told apart. */
  colour: 'teal' | 'blue' | 'plum' | 'green' | 'clay' | 'indigo';
  /** The latest course is shown first, in full. */
  addedOn: string;
  /** The lesson whose first picture stands for the course. */
  sample: string;
  lessons: LessonSource[];
};
