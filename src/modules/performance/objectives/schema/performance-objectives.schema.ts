import {
  AnyPgColumn,
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies, users } from 'src/drizzle/schema';

import { performanceCycles } from '../../cycle/schema/performance-cycles.schema';

/** A company or team objective. Tasks link to one, and progress rolls up. */
export const performanceObjectives = pgTable(
  'performance_objectives',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    cycleId: uuid('cycle_id')
      .notNull()
      .references(() => performanceCycles.id, { onDelete: 'cascade' }),
    parentId: uuid('parent_id').references(
      (): AnyPgColumn => performanceObjectives.id,
      { onDelete: 'set null' },
    ),
    // company | team
    level: varchar('level', { length: 10 }).notNull(),
    title: text('title').notNull(),
    description: text('description'),
    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    isArchived: boolean('is_archived').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index('performance_objectives_company_cycle_idx').on(
      t.companyId,
      t.cycleId,
    ),
    index('performance_objectives_parent_idx').on(t.parentId),
  ],
);
