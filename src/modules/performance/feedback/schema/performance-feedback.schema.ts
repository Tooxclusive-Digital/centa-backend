import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  index,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies, employees, users } from 'src/drizzle/schema';
import { performanceGoals } from '../../goals/schema/performance-goals.schema';

export const performanceFeedback = pgTable(
  'performance_feedback',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),

    senderId: uuid('sender_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    recipientId: uuid('recipient_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),

    type: text('type').notNull(), // 'peer', 'manager', 'employee'

    isAnonymous: boolean('is_anonymous').default(false),

    // Quick feedback, given at any time rather than through a form: a
    // message, whether it's praise or something to work on ('praise' or
    // 'improve'), and the task it's about, if any. Null for form feedback.
    body: text('body'),
    kind: varchar('kind', { length: 16 }),
    goalId: uuid('goal_id').references(() => performanceGoals.id, {
      onDelete: 'set null',
    }),

    submittedAt: timestamp('submitted_at').defaultNow(),

    createdAt: timestamp('created_at').defaultNow(),
    isArchived: boolean('is_archived').default(false),
  },
  (t) => [
    index('idx_feedback_recipient_id').on(t.recipientId),
    index('idx_feedback_sender_id').on(t.senderId),
    index('idx_feedback_company_id').on(t.companyId),
    index('idx_feedback_goal_id').on(t.goalId),
  ],
);
