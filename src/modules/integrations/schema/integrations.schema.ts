import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

import { companies, users } from 'src/drizzle/schema';

/**
 * A signed-in account: a person's Google or Outlook calendar (userId set),
 * or the company's Slack workspace (userId null). Tokens are encrypted
 * (TokenCipher) and never leave the backend.
 */
export const integrationConnections = pgTable(
  'integration_connections',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    userId: uuid('user_id').references(() => users.id, {
      onDelete: 'cascade',
    }),
    /** google_calendar | microsoft_calendar | slack */
    provider: varchar('provider', { length: 32 }).notNull(),
    /** The account's own ID: Google/Microsoft user, Slack team. */
    accountId: text('account_id'),
    /** What the UI shows: the calendar's email, or the Slack workspace name. */
    accountLabel: text('account_label'),
    scopes: text('scopes'),
    accessTokenEnc: text('access_token_enc'),
    refreshTokenEnc: text('refresh_token_enc'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', {
      withTimezone: true,
    }),
    /** active | needs_reconnect */
    status: varchar('status', { length: 20 }).notNull().default('active'),
    lastError: text('last_error'),
    lastErrorAt: timestamp('last_error_at', { withTimezone: true }),
    lastSyncedAt: timestamp('last_synced_at', { withTimezone: true }),
    /**
     * Provider extras: Slack bot user and team; calendar change
     * subscriptions (channel, resource, expiry).
     */
    metadata: jsonb('metadata')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    connectedBy: uuid('connected_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    connectedAt: timestamp('connected_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('integration_connections_company_idx').on(t.companyId, t.provider),
    // One calendar per person per provider.
    uniqueIndex('integration_connections_user_provider_uq')
      .on(t.userId, t.provider)
      .where(sql`${t.userId} IS NOT NULL`),
    // One company-wide connection (Slack) per company.
    uniqueIndex('integration_connections_company_provider_uq')
      .on(t.companyId, t.provider)
      .where(sql`${t.userId} IS NULL`),
  ],
);

/** What a company has turned on, and how (see DEFAULT_SETTINGS). */
export const companyIntegrations = pgTable(
  'company_integrations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    /** calendar | slack | calendar_feeds | google_workspace */
    integration: varchar('integration', { length: 32 }).notNull(),
    settings: jsonb('settings')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    updatedBy: uuid('updated_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('company_integrations_company_integration_uq').on(
      t.companyId,
      t.integration,
    ),
  ],
);

/**
 * A CentaHR record's event on someone's calendar: a 1-on-1 or interview
 * on the organiser's, or approved leave on the employee's own.
 */
export const calendarEventLinks = pgTable(
  'calendar_event_links',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    /** one_on_one | interview | leave */
    sourceType: varchar('source_type', { length: 20 }).notNull(),
    sourceId: uuid('source_id').notNull(),
    /** Whose calendar the event is on. */
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** Null when written through the company's Workspace delegation. */
    connectionId: uuid('connection_id').references(
      () => integrationConnections.id,
      { onDelete: 'cascade' },
    ),
    provider: varchar('provider', { length: 32 }).notNull(),
    externalEventId: text('external_event_id').notNull(),
    externalCalendarId: text('external_calendar_id')
      .notNull()
      .default('primary'),
    meetingLink: text('meeting_link'),
    /** The start and end last written, to tell our own echo from a move. */
    syncedStart: timestamp('synced_start', { withTimezone: true }),
    syncedEnd: timestamp('synced_end', { withTimezone: true }),
    /** A hash of what was last written: unchanged entries aren't re-sent. */
    syncedHash: text('synced_hash'),
    lastSyncedAt: timestamp('last_synced_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('calendar_event_links_source_user_uq').on(
      t.sourceType,
      t.sourceId,
      t.userId,
    ),
    index('calendar_event_links_connection_idx').on(t.connectionId),
    index('calendar_event_links_event_idx').on(t.provider, t.externalEventId),
  ],
);

/**
 * A private subscribe link (who's out, holidays, my shifts). The token is
 * kept encrypted so the link can be shown again, and hashed for lookup.
 */
export const calendarFeeds = pgTable(
  'calendar_feeds',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** whos_out | holidays | my_shifts */
    kind: varchar('kind', { length: 20 }).notNull(),
    tokenHash: text('token_hash').notNull(),
    tokenEnc: text('token_enc').notNull(),
    lastFetchedAt: timestamp('last_fetched_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('calendar_feeds_token_hash_uq').on(t.tokenHash),
    uniqueIndex('calendar_feeds_user_kind_uq').on(t.userId, t.kind),
  ],
);

/** A person's own choices, e.g. turning off Slack direct messages. */
export const integrationUserPreferences = pgTable(
  'integration_user_preferences',
  {
    userId: uuid('user_id')
      .primaryKey()
      .references(() => users.id, { onDelete: 'cascade' }),
    slackDirectMessages: boolean('slack_direct_messages')
      .notNull()
      .default(true),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
);
