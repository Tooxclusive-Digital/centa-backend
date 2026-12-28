import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgSequence,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies } from 'src/modules/core/company/schema/company.schema';
import { users } from 'src/modules/auth/schema';
import {
  billingCycleEnum,
  type BillingCycle,
} from './company-subscriptions.schema';
import { subscriptionPlans } from './subscription-plans.schema';

/** Numbers receipts: CHR-2026-1001, CHR-2026-1002 and so on. */
export const billingReceiptNumbers = pgSequence('billing_receipt_numbers', {
  startWith: 1001,
});

/**
 * How a company pays: its saved card, and the bank account number Paystack
 * gives it. The card is only Paystack's token for it, encrypted; the card
 * number itself never reaches us.
 */
export const billingAccounts = pgTable('billing_accounts', {
  companyId: uuid('company_id')
    .primaryKey()
    .references(() => companies.id, { onDelete: 'cascade' }),

  cardToken: varchar('card_token', { length: 500 }),
  // Paystack only charges a saved card with the email it was saved with.
  cardEmail: varchar('card_email', { length: 255 }),
  cardBrand: varchar('card_brand', { length: 50 }),
  cardLast4: varchar('card_last4', { length: 4 }),
  cardExpMonth: varchar('card_exp_month', { length: 2 }),
  cardExpYear: varchar('card_exp_year', { length: 4 }),
  autoPay: boolean('auto_pay').notNull().default(false),

  // Paystack's customer for the account number, to look up its transfers.
  paystackCustomerId: varchar('paystack_customer_id', { length: 50 }),
  accountNumber: varchar('account_number', { length: 20 }).unique(),
  accountName: varchar('account_name', { length: 255 }),
  bankName: varchar('bank_name', { length: 100 }),

  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/** One line of a bill: what it's for, how it's worked out, the amount. */
export type BillLine = {
  label: string;
  note: string | null;
  amount: number;
  /** The line that's VAT, for adding it up when it's time to hand it over. */
  vat?: true;
};

/** Who the receipt is made out to, as it was on the day. */
export type BillTo = {
  name: string;
  address: string | null;
  taxId: string | null;
};

/**
 * start: the first payment. renewal: the next period. change: moving up a
 * plan, or to a longer cycle. card: a small charge that checks a new card,
 * kept as credit.
 */
export type PaymentKind = 'start' | 'renewal' | 'change' | 'card';

/**
 * pending: waiting for the money. paid: done, and the plan was updated.
 * credited: the money came, but the plan had moved on, so it's credit.
 * failed: the card was declined. closed: replaced or given up on.
 */
export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'credited'
  | 'failed'
  | 'closed';

/**
 * A bill and what became of it. It keeps what was bought, so paying gives
 * exactly what was shown, whatever changes in between.
 */
export const billingPayments = pgTable(
  'billing_payments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),

    // Ours, and Paystack's name for the charge. Unique, so a payment that's
    // reported twice (the browser coming back, and Paystack's message)
    // counts once.
    reference: varchar('reference', { length: 100 }).notNull().unique(),
    receiptNumber: varchar('receipt_number', { length: 30 }).unique(),

    kind: varchar('kind', { length: 20 }).$type<PaymentKind>().notNull(),
    status: varchar('status', { length: 20 })
      .$type<PaymentStatus>()
      .notNull()
      .default('pending'),
    method: varchar('method', { length: 20 })
      .$type<'card' | 'transfer'>()
      .notNull(),
    // True when we charged the saved card on the due date; false when
    // someone chose to pay.
    automatic: boolean('automatic').notNull().default(false),

    planId: uuid('plan_id').references(() => subscriptionPlans.id, {
      onDelete: 'set null',
    }),
    planName: varchar('plan_name', { length: 100 }),
    billingCycle: billingCycleEnum('billing_cycle').$type<BillingCycle>(),
    people: integer('people').notNull().default(0),

    lines: jsonb('lines').$type<BillLine[]>().notNull().default([]),
    amountNGN: integer('amount_ngn').notNull(),
    // How much of the amount came from credit already on the account.
    creditNGN: integer('credit_ngn').notNull().default(0),

    // The paid period it leads to. startsWhenPaid: from the day the money
    // arrives, not periodStart.
    periodStart: timestamp('period_start', { withTimezone: true }),
    periodEnd: timestamp('period_end', { withTimezone: true }),
    startsWhenPaid: boolean('starts_when_paid').notNull().default(false),
    periodValueNGN: integer('period_value_ngn'),
    // When the plan takes over, if that isn't as soon as it's paid.
    planFrom: timestamp('plan_from', { withTimezone: true }),
    // The subscription it was worked out from. If that has changed by the
    // time the money comes, the money is kept as credit instead.
    basis: varchar('basis', { length: 200 }),
    // The due date a renewal is for, to count tries at the card.
    dueAt: timestamp('due_at', { withTimezone: true }),

    saveCard: boolean('save_card').notNull().default(false),
    paidWith: varchar('paid_with', { length: 100 }),
    failureReason: varchar('failure_reason', { length: 255 }),
    receiptEmail: varchar('receipt_email', { length: 255 }),
    billTo: jsonb('bill_to').$type<BillTo>(),

    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('billing_payments_company_idx').on(t.companyId, t.createdAt),
    index('billing_payments_status_idx').on(t.status),
  ],
);

/**
 * Money received that isn't tied to one bill: every bank transfer, and a
 * card payment the plan had moved past. What's left after the bills paid
 * from it is the company's credit.
 */
export const billingCredits = pgTable(
  'billing_credits',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    // Paystack's reference for the money, so each amount counts once.
    reference: varchar('reference', { length: 100 }).notNull().unique(),
    source: varchar('source', { length: 20 })
      .$type<'card' | 'transfer'>()
      .notNull(),
    amountKobo: bigint('amount_kobo', { mode: 'number' }).notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('billing_credits_company_idx').on(t.companyId)],
);

export type BillingAccount = typeof billingAccounts.$inferSelect;
export type BillingPayment = typeof billingPayments.$inferSelect;
