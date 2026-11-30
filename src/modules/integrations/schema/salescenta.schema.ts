import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

import { companies, employees, jobRoles, users } from 'src/drizzle/schema';

/**
 * An employee and their SalesCenta user (see workspace/docs/unification).
 * Keeps the last known SalesCenta role and stores, so suggestions can learn
 * from colleagues without asking SalesCenta each time.
 */
export const salescentaLinks = pgTable(
  'salescenta_links',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    employeeId: uuid('employee_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),
    salescentaUserId: uuid('salescenta_user_id').notNull(),
    roleName: varchar('role_name', { length: 64 }),
    storeIds: jsonb('store_ids').$type<string[]>().notNull().default([]),
    /**
     * Given every store from CentaHR (an HR manager, say). The nightly check
     * adds stores SalesCenta gains later, until an admin changes their access
     * by hand in SalesCenta.
     */
    allStores: boolean('all_stores').notNull().default(false),
    /** matched (found in both) | granted (given access from CentaHR) */
    source: varchar('source', { length: 20 }).notNull(),
    /** When an admin last changed their role or stores in SalesCenta itself. */
    roleSetByHandAt: timestamp('role_set_by_hand_at', { withTimezone: true }),
    linkedBy: uuid('linked_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    linkedAt: timestamp('linked_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    /** Their access ended (they left), or the user was removed in SalesCenta. */
    endedAt: timestamp('ended_at', { withTimezone: true }),
  },
  (t) => [
    uniqueIndex('salescenta_links_employee_uq').on(t.employeeId),
    uniqueIndex('salescenta_links_user_uq').on(t.companyId, t.salescentaUserId),
  ],
);

/**
 * What the owner chose for someone: SalesCenta access with a role, or none.
 * "None" choices are how CentaHR learns that, say, drivers don't use it.
 */
export const salescentaChoices = pgTable(
  'salescenta_choices',
  {
    employeeId: uuid('employee_id')
      .primaryKey()
      .references(() => employees.id, { onDelete: 'cascade' }),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    jobRoleId: uuid('job_role_id').references(() => jobRoles.id, {
      onDelete: 'set null',
    }),
    /** A SalesCenta role name, or null for no access. */
    roleName: varchar('role_name', { length: 64 }),
    chosenBy: uuid('chosen_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    chosenAt: timestamp('chosen_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('salescenta_choices_company_idx').on(t.companyId, t.jobRoleId)],
);

/** An owner's correction in "What CentaHR has learned": a job role → a role, or none. */
export const salescentaRolePatterns = pgTable(
  'salescenta_role_patterns',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    jobRoleId: uuid('job_role_id')
      .notNull()
      .references(() => jobRoles.id, { onDelete: 'cascade' }),
    /** null: people in this job don't use SalesCenta. */
    roleName: varchar('role_name', { length: 64 }),
    setBy: uuid('set_by').references(() => users.id, { onDelete: 'set null' }),
    setAt: timestamp('set_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex('salescenta_role_patterns_uq').on(t.companyId, t.jobRoleId),
  ],
);

/** A one-tap question after a promotion or move: "Make her store manager too?" */
export const salescentaPrompts = pgTable(
  'salescenta_prompts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    employeeId: uuid('employee_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),
    /** role | store | leave */
    kind: varchar('kind', { length: 10 }).notNull(),
    suggestedRole: varchar('suggested_role', { length: 64 }),
    suggestedStoreIds: jsonb('suggested_store_ids')
      .$type<string[]>()
      .notNull()
      .default([]),
    reason: text('reason'),
    /** open | accepted | dismissed */
    status: varchar('status', { length: 12 }).notNull().default('open'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
    resolvedBy: uuid('resolved_by').references(() => users.id, {
      onDelete: 'set null',
    }),
  },
  (t) => [
    index('salescenta_prompts_open_idx')
      .on(t.companyId, t.status)
      .where(sql`${t.status} = 'open'`),
  ],
);

/**
 * Changes on their way to another product, written in the same transaction
 * as the change itself so none is lost if the other side is down. The row
 * ID is the Idempotency-Key, so a retry never does the work twice.
 */
export const integrationOutbox = pgTable(
  'integration_outbox',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    provider: varchar('provider', { length: 32 }).notNull(),
    kind: varchar('kind', { length: 48 }).notNull(),
    employeeId: uuid('employee_id').references(() => employees.id, {
      onDelete: 'set null',
    }),
    payload: jsonb('payload')
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    /** pending | sent | failed */
    status: varchar('status', { length: 12 }).notNull().default('pending'),
    attempts: integer('attempts').notNull().default(0),
    lastError: text('last_error'),
    result: jsonb('result').$type<Record<string, unknown>>(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    sentAt: timestamp('sent_at', { withTimezone: true }),
  },
  (t) => [
    index('integration_outbox_pending_idx')
      .on(t.status, t.createdAt)
      .where(sql`${t.status} = 'pending'`),
    index('integration_outbox_employee_idx').on(t.employeeId, t.kind),
  ],
);
