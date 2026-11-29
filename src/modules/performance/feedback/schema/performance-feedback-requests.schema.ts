import {
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies, employees, users } from 'src/drizzle/schema';
import { performanceGoals } from '../../goals/schema/performance-goals.schema';
import { performanceFeedback } from './performance-feedback.schema';

/**
 * Someone asking a colleague for feedback on a task of theirs. Pending until
 * the colleague gives it (linking the feedback) or declines.
 */
export const feedbackRequests = pgTable(
  'performance_feedback_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    // Who asked, and whose work it's about (their own).
    requesterId: uuid('requester_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    subjectId: uuid('subject_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),
    // Who was asked.
    responderId: uuid('responder_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),
    goalId: uuid('goal_id').references(() => performanceGoals.id, {
      onDelete: 'cascade',
    }),
    message: text('message'),
    // 'pending', 'given' or 'declined'.
    status: varchar('status', { length: 16 }).notNull().default('pending'),
    feedbackId: uuid('feedback_id').references(() => performanceFeedback.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    answeredAt: timestamp('answered_at'),
  },
  (t) => [
    index('feedback_requests_responder_idx').on(t.responderId, t.status),
    index('feedback_requests_requester_idx').on(t.requesterId),
    index('feedback_requests_goal_idx').on(t.goalId),
  ],
);
