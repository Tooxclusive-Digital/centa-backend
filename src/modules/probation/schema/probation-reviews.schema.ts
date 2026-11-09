import {
  date,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies, employees, users } from 'src/drizzle/schema';

/**
 * A manager's recommendation at the end of someone's probation, and HR's
 * decision on it. One row per recommendation, so "sent back" keeps its history.
 */
export const probationReviews = pgTable(
  'probation_reviews',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    employeeId: uuid('employee_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),
    probationEndDate: date('probation_end_date'),
    // confirm | extend | end
    recommendation: varchar('recommendation', { length: 10 }).notNull(),
    newEndDate: date('new_end_date'),
    managerNote: text('manager_note'),
    recommendedBy: uuid('recommended_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    recommendedAt: timestamp('recommended_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    // awaiting_hr | confirmed | extended | ended | sent_back
    status: varchar('status', { length: 20 }).notNull().default('awaiting_hr'),
    decidedBy: uuid('decided_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
    decisionNote: text('decision_note'),
  },
  (t) => [
    index('probation_reviews_company_status_idx').on(t.companyId, t.status),
    index('probation_reviews_employee_idx').on(t.employeeId),
  ],
);
