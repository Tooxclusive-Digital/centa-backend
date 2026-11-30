import {
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

import { companies, users } from 'src/drizzle/schema';

import { applications } from '../../applications/schema/applications.schema';
import { candidates } from './candidates.schema';

/**
 * Email a recruiter sent a candidate from CentaHR. It goes out from
 * CentaHR's own address with the recruiter as reply-to, so replies land
 * in the recruiter's inbox (this replaced reading and sending via Gmail).
 */
export const candidateMessages = pgTable(
  'candidate_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    candidateId: uuid('candidate_id')
      .notNull()
      .references(() => candidates.id, { onDelete: 'cascade' }),
    applicationId: uuid('application_id').references(() => applications.id, {
      onDelete: 'set null',
    }),
    sentBy: uuid('sent_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    toEmail: varchar('to_email', { length: 255 }).notNull(),
    replyTo: varchar('reply_to', { length: 255 }),
    subject: varchar('subject', { length: 255 }).notNull(),
    body: text('body').notNull(),
    /** sent | failed */
    status: varchar('status', { length: 20 }).notNull().default('sent'),
    providerMessageId: text('provider_message_id'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('candidate_messages_candidate_idx').on(t.candidateId, t.createdAt),
    index('candidate_messages_company_idx').on(t.companyId),
  ],
);
