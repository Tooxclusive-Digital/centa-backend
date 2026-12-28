import {
  index,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies } from 'src/modules/core/company/schema/company.schema';
import { subscriptionPlans } from './subscription-plans.schema';

export const subscriptionStatusEnum = pgEnum('subscription_status', [
  'trialing',
  'active',
  'past_due',
  'cancelled',
]);

export const billingCycleEnum = pgEnum('billing_cycle', [
  'monthly',
  'quarterly',
  'semiannual',
  'annual',
]);

/**
 * One subscription per company. A payment (billing-payments.schema.ts)
 * starts the next period: by card or transfer through Paystack, or a
 * transfer a platform admin records.
 */
export const companySubscriptions = pgTable(
  'company_subscriptions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .unique()
      .references(() => companies.id, { onDelete: 'cascade' }),

    planId: uuid('plan_id')
      .notNull()
      .references(() => subscriptionPlans.id, { onDelete: 'restrict' }),
    status: subscriptionStatusEnum('status').notNull().default('trialing'),
    billingCycle: billingCycleEnum('billing_cycle')
      .notNull()
      .default('monthly'),
    // An agreed amount per cycle that replaces the plan's price. Null: the
    // amount is worked out from the plan and the number of employees.
    amountNGN: integer('amount_ngn'),

    trialEndsAt: timestamp('trial_ends_at', { withTimezone: true }),
    currentPeriodStart: timestamp('current_period_start', {
      withTimezone: true,
    }),
    currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }),
    // What the whole of the current period is worth, to work out what's
    // unused when the plan changes part way. Null: the plan's price now.
    periodValueNGN: integer('period_value_ngn'),

    // A change already decided that starts later: moving down at the end of
    // the paid period, or the plan bought during a trial, once it ends.
    nextPlanId: uuid('next_plan_id').references(() => subscriptionPlans.id, {
      onDelete: 'set null',
    }),
    nextBillingCycle: billingCycleEnum('next_billing_cycle'),
    nextChangeAt: timestamp('next_change_at', { withTimezone: true }),
    nextChangeReason: varchar('next_change_reason', { length: 255 }),

    // The due date the last renewal notice was for, and which notice it was
    // (7, 3 or 1 days before, or 0 once overdue), so each goes out once.
    renewalNoticeFor: timestamp('renewal_notice_for', { withTimezone: true }),
    renewalNoticeStage: integer('renewal_notice_stage'),

    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('company_subscriptions_status_idx').on(t.status),
    index('company_subscriptions_plan_idx').on(t.planId),
  ],
);

export type CompanySubscription = typeof companySubscriptions.$inferSelect;
export type BillingCycle = (typeof billingCycleEnum.enumValues)[number];
