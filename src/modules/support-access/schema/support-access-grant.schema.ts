import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { users } from 'src/modules/auth/schema/users.schema';
import { companies } from 'src/modules/core/company/schema/company.schema';
import { platformAdmins } from 'src/modules/platform-admin/schema/platform-admin.schema';

/**
 * A company's consent for CentaHR support to work in its account.
 *
 * One grant covers one job: support asks with a reason, the company's
 * HR manager (or super admin) approves it from an email, and support gets a
 * bounded window. Nothing here grants access by itself; an active grant is
 * what minting a support session requires, and every request in the
 * session checks the grant is still live.
 *
 * Two clocks:
 * - consentExpiresAt: how long the company has to answer (7 days).
 * - sessionExpiresAt: how long support can work once approved (3 days).
 *   The company can end it at any time.
 */
export const supportAccessGrants = pgTable(
  'support_access_grants',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    /** The HR manager or super admin who consents, and whose account support works as. */
    accountUserId: uuid('account_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** The support operator who asked. Only they can use the grant. */
    requestedByAdminId: uuid('requested_by_admin_id')
      .notNull()
      .references(() => platformAdmins.id, { onDelete: 'restrict' }),
    /** Shown to the company in the email and the banner. */
    reason: text('reason').notNull(),
    /** SHA-256 of the consent link's token; the token itself is never stored. */
    tokenHash: text('token_hash').notNull(),
    consentExpiresAt: timestamp('consent_expires_at').notNull(),
    consentedAt: timestamp('consented_at'),
    sessionExpiresAt: timestamp('session_expires_at'),
    /** Declined before approving, or ended after. */
    deniedAt: timestamp('denied_at'),
    revokedAt: timestamp('revoked_at'),
    lastResumedAt: timestamp('last_resumed_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('uq_support_access_grants_token_hash').on(t.tokenHash),
    index('idx_support_access_grants_company').on(t.companyId, t.createdAt),
    index('idx_support_access_grants_admin').on(t.requestedByAdminId),
  ],
);
