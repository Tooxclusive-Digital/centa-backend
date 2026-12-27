import { index, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { companies } from './company.schema';

/**
 * Which ad or link brought a company to CentaHR, saved once as it signs up.
 * Kept apart from `companies`: only the platform admin reads it, and a
 * company without a row signed up before this was recorded.
 */
export const companySignupSources = pgTable(
  'company_signup_sources',
  {
    companyId: uuid('company_id')
      .primaryKey()
      .references(() => companies.id, { onDelete: 'cascade' }),
    /** The name shown, e.g. "Google ad" (see signup-source.ts). */
    source: varchar('source', { length: 100 }).notNull(),

    // What the link and the browser said, as they said it.
    utmSource: varchar('utm_source', { length: 100 }),
    medium: varchar('medium', { length: 100 }),
    campaign: varchar('campaign', { length: 100 }),
    content: varchar('content', { length: 100 }),
    term: varchar('term', { length: 100 }),
    referrer: varchar('referrer', { length: 100 }),
    page: varchar('page', { length: 100 }),

    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('company_signup_sources_source_idx').on(t.source)],
);
