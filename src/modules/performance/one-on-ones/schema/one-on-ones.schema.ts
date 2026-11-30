import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies, employees, users } from 'src/drizzle/schema';

import { performanceGoals } from '../../goals/schema/performance-goals.schema';

export const oneOnOnes = pgTable(
  'one_on_ones',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    managerId: uuid('manager_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),
    reportId: uuid('report_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }).notNull(),
    // How long it runs, for the calendar event and invite.
    durationMins: integer('duration_mins').notNull().default(30),
    // scheduled | completed | cancelled
    status: varchar('status', { length: 20 }).notNull().default('scheduled'),
    sharedNotes: text('shared_notes'),
    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (t) => [
    index('one_on_ones_manager_idx').on(t.managerId),
    index('one_on_ones_report_idx').on(t.reportId),
    index('one_on_ones_company_idx').on(t.companyId),
    // The reminders: scheduled meetings in a time window, every five minutes.
    index('one_on_ones_status_scheduled_idx').on(t.status, t.scheduledFor),
  ],
);

/** The shared agenda. An item can point at one of the report's tasks. */
export const oneOnOneAgendaItems = pgTable(
  'one_on_one_agenda_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    oneOnOneId: uuid('one_on_one_id')
      .notNull()
      .references(() => oneOnOnes.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    addedBy: uuid('added_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    isDone: boolean('is_done').notNull().default(false),
    goalId: uuid('goal_id').references(() => performanceGoals.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index('one_on_one_agenda_items_meeting_idx').on(t.oneOnOneId),
    // Deleting a task clears this link; an index keeps that a lookup.
    index('one_on_one_agenda_items_goal_idx').on(t.goalId),
  ],
);

/** One per person per meeting, and only its author ever reads it. */
export const oneOnOnePrivateNotes = pgTable(
  'one_on_one_private_notes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    oneOnOneId: uuid('one_on_one_id')
      .notNull()
      .references(() => oneOnOnes.id, { onDelete: 'cascade' }),
    authorId: uuid('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    body: text('body').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex('one_on_one_private_notes_author_idx').on(
      t.oneOnOneId,
      t.authorId,
    ),
  ],
);
