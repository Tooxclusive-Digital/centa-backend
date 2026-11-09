import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { companies, users } from 'src/drizzle/schema';

import { performanceGoals } from '../../goals/schema/performance-goals.schema';
import { performanceAssessments } from './performance-assessments.schema';

/**
 * A reviewer's rating of one task, 1 to 5. On a shared task this is the
 * person's own contribution; the team's result is rated separately below.
 */
export const performanceTaskRatings = pgTable(
  'performance_task_ratings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    assessmentId: uuid('assessment_id')
      .notNull()
      .references(() => performanceAssessments.id, { onDelete: 'cascade' }),
    goalId: uuid('goal_id')
      .notNull()
      .references(() => performanceGoals.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    ratedBy: uuid('rated_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex('performance_task_ratings_assessment_goal_idx').on(
      t.assessmentId,
      t.goalId,
    ),
    index('performance_task_ratings_goal_idx').on(t.goalId),
  ],
);

/** The one result a shared task gets, whoever on the team is being reviewed. */
export const performanceSharedTaskResults = pgTable(
  'performance_shared_task_results',
  {
    sharedTaskId: uuid('shared_task_id').primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    ratedBy: uuid('rated_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index('performance_shared_task_results_company_idx').on(t.companyId)],
);
