import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies, employees, users } from 'src/drizzle/schema';

import type { CourseSource } from '../content/types';

/**
 * Learn. Courses are written by Centa and published into learning_courses;
 * the other tables point to them by slug and lesson code. Those belong to a
 * company: its rules, who takes what, and how they're getting on.
 */

/**
 * The courses, one row each, the whole of one in `content`. They're
 * published by running the SQL that `npm run course:sql` writes, never from
 * the app, and the app picks them up within a minute.
 */
export const learningCourses = pgTable('learning_courses', {
  slug: varchar('slug', { length: 60 }).primaryKey(),
  content: jsonb('content').$type<CourseSource>().notNull(),
  // Its place in the library, lowest first.
  position: integer('position').notNull(),
  // A retired course is hidden everywhere, as if it had never been published.
  status: varchar('status', { length: 12 })
    .$type<'published' | 'retired'>()
    .notNull()
    .default('published'),
  // Goes up each time its content changes.
  revision: integer('revision').notNull().default(1),
  publishedAt: timestamp('published_at').notNull().defaultNow(),
});

/** Each version of a course as it was published, to see or go back to. */
export const learningCourseRevisions = pgTable(
  'learning_course_revisions',
  {
    slug: varchar('slug', { length: 60 }).notNull(),
    revision: integer('revision').notNull(),
    content: jsonb('content').$type<CourseSource>().notNull(),
    publishedAt: timestamp('published_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.slug, t.revision] })],
);

/** What a company wrote in the blanks of one lesson. */
export const learningCompanyRules = pgTable(
  'learning_company_rules',
  {
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    courseSlug: varchar('course_slug', { length: 60 }).notNull(),
    lessonCode: varchar('lesson_code', { length: 12 }).notNull(),
    values: jsonb('values').$type<Record<string, string>>().notNull(),
    // Goes up with each change, so people can be asked to redo the lesson.
    version: integer('version').notNull().default(1),
    updatedBy: uuid('updated_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.companyId, t.courseSlug, t.lessonCode] })],
);

export const LEARNING_AUDIENCES = ['everyone', 'roles', 'people'] as const;
export type LearningAudience = (typeof LEARNING_AUDIENCES)[number];

/**
 * Who takes a course. 'everyone' and 'roles' keep working: people who match
 * later are added too, until it's ended. 'self' is a course HR has opened to
 * staff: nobody is added, but anyone can start it until it's ended.
 */
export const learningAssignments = pgTable(
  'learning_assignments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    courseSlug: varchar('course_slug', { length: 60 }).notNull(),
    audience: varchar('audience', { length: 10 })
      .$type<LearningAudience | 'self'>()
      .notNull(),
    // For 'roles'.
    jobRoleIds: jsonb('job_role_ids').$type<string[]>().notNull().default([]),
    // One or the other: days from when they get it, or a date.
    dueDays: integer('due_days'),
    dueOn: date('due_on', { mode: 'string' }),
    remind: boolean('remind').notNull().default(true),
    // Whether people redo a lesson when it changes.
    askAgain: boolean('ask_again').notNull().default(true),
    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    // No longer adding people. Those who have the course keep it.
    endedAt: timestamp('ended_at'),
  },
  (t) => [
    index('learning_assignments_company_id_idx').on(t.companyId, t.courseSlug),
  ],
);

/** One person on one course. */
export const learningEnrolments = pgTable(
  'learning_enrolments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    courseSlug: varchar('course_slug', { length: 60 }).notNull(),
    employeeId: uuid('employee_id')
      .references(() => employees.id, { onDelete: 'cascade' })
      .notNull(),
    assignmentId: uuid('assignment_id').references(
      () => learningAssignments.id,
      { onDelete: 'set null' },
    ),
    assignedOn: date('assigned_on', { mode: 'string' }).notNull(),
    // Empty for a course they picked themselves: nobody set them a date.
    dueOn: date('due_on', { mode: 'string' }),
    remind: boolean('remind').notNull().default(true),
    askAgain: boolean('ask_again').notNull().default(true),
    // The first time they finished every lesson. Kept if a lesson changes.
    completedAt: timestamp('completed_at'),
    certificateNumber: varchar('certificate_number', { length: 20 }),
    // Reminders sent, so none goes twice.
    soonRemindedOn: date('soon_reminded_on', { mode: 'string' }),
    lateRemindedOn: date('late_reminded_on', { mode: 'string' }),
    hrRemindedOn: date('hr_reminded_on', { mode: 'string' }),
    // The changed lessons they've been told about.
    changesTold: text('changes_told'),
    // Taken off the course by HR. Kept so a role or everyone assignment
    // doesn't put them back.
    removedAt: timestamp('removed_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('learning_enrolments_employee_course_uq').on(
      t.employeeId,
      t.courseSlug,
    ),
    index('learning_enrolments_company_id_idx').on(t.companyId, t.courseSlug),
    uniqueIndex('learning_enrolments_certificate_uq').on(t.certificateNumber),
  ],
);

/** A lesson someone finished, and which edition of it. */
export const learningProgress = pgTable(
  'learning_progress',
  {
    enrolmentId: uuid('enrolment_id')
      .references(() => learningEnrolments.id, { onDelete: 'cascade' })
      .notNull(),
    lessonCode: varchar('lesson_code', { length: 12 }).notNull(),
    edition: varchar('edition', { length: 20 }).notNull(),
    completedAt: timestamp('completed_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.enrolmentId, t.lessonCode] })],
);

/** How someone answered a question: their first try, and if they got it. */
export const learningAnswers = pgTable(
  'learning_answers',
  {
    enrolmentId: uuid('enrolment_id')
      .references(() => learningEnrolments.id, { onDelete: 'cascade' })
      .notNull(),
    // The lesson code and the question's number in it, such as S-06.1.
    questionId: varchar('question_id', { length: 16 }).notNull(),
    edition: varchar('edition', { length: 20 }).notNull(),
    firstTry: boolean('first_try').notNull(),
    gotIt: boolean('got_it').notNull(),
    tries: integer('tries').notNull().default(1),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.enrolmentId, t.questionId] })],
);

/** Courses customers ask Centa for. */
export const learningSuggestions = pgTable('learning_suggestions', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id')
    .references(() => companies.id, { onDelete: 'cascade' })
    .notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
