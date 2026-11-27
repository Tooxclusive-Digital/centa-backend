import { sql } from 'drizzle-orm';
import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

/**
 * The plans a company can be on. A plan sets the price per active employee
 * per month, a minimum monthly fee, and which modules beyond the core it
 * includes (see plan-modules.ts). The lowest rank is the plan everyone
 * starts on.
 */
export const subscriptionPlans = pgTable('subscription_plans', {
  id: uuid('id').defaultRandom().primaryKey(),
  key: varchar('key', { length: 50 }).notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  rank: integer('rank').notNull(),

  // Naira per active employee per month. Null: priced by agreement.
  pricePerEmployeeNGN: integer('price_per_employee_ngn'),
  // The least a company pays a month, however few employees it has.
  minimumMonthlyNGN: integer('minimum_monthly_ngn'),

  modules: text('modules')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  // Shown on the Billing and plan page. Enterprise-style plans can hide.
  isPublic: boolean('is_public').notNull().default(true),

  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;
