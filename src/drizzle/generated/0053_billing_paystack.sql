CREATE SEQUENCE "public"."billing_receipt_numbers" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1001 CACHE 1;--> statement-breakpoint
CREATE TABLE "billing_accounts" (
	"company_id" uuid PRIMARY KEY NOT NULL,
	"card_token" varchar(500),
	"card_email" varchar(255),
	"card_brand" varchar(50),
	"card_last4" varchar(4),
	"card_exp_month" varchar(2),
	"card_exp_year" varchar(4),
	"auto_pay" boolean DEFAULT false NOT NULL,
	"paystack_customer_id" varchar(50),
	"account_number" varchar(20),
	"account_name" varchar(255),
	"bank_name" varchar(100),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "billing_accounts_account_number_unique" UNIQUE("account_number")
);
--> statement-breakpoint
CREATE TABLE "billing_credits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"reference" varchar(100) NOT NULL,
	"source" varchar(20) NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "billing_credits_reference_unique" UNIQUE("reference")
);
--> statement-breakpoint
CREATE TABLE "billing_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"reference" varchar(100) NOT NULL,
	"receipt_number" varchar(30),
	"kind" varchar(20) NOT NULL,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"method" varchar(20) NOT NULL,
	"automatic" boolean DEFAULT false NOT NULL,
	"plan_id" uuid,
	"plan_name" varchar(100),
	"billing_cycle" "billing_cycle",
	"people" integer DEFAULT 0 NOT NULL,
	"lines" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"amount_ngn" integer NOT NULL,
	"credit_ngn" integer DEFAULT 0 NOT NULL,
	"period_start" timestamp with time zone,
	"period_end" timestamp with time zone,
	"starts_when_paid" boolean DEFAULT false NOT NULL,
	"period_value_ngn" integer,
	"plan_from" timestamp with time zone,
	"basis" varchar(200),
	"due_at" timestamp with time zone,
	"save_card" boolean DEFAULT false NOT NULL,
	"paid_with" varchar(100),
	"failure_reason" varchar(255),
	"receipt_email" varchar(255),
	"bill_to" jsonb,
	"created_by" uuid,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "billing_payments_reference_unique" UNIQUE("reference"),
	CONSTRAINT "billing_payments_receipt_number_unique" UNIQUE("receipt_number")
);
--> statement-breakpoint
ALTER TABLE "company_subscriptions" ADD COLUMN "period_value_ngn" integer;--> statement-breakpoint
ALTER TABLE "company_subscriptions" ADD COLUMN "next_plan_id" uuid;--> statement-breakpoint
ALTER TABLE "company_subscriptions" ADD COLUMN "next_billing_cycle" "billing_cycle";--> statement-breakpoint
ALTER TABLE "company_subscriptions" ADD COLUMN "next_change_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "company_subscriptions" ADD COLUMN "next_change_reason" varchar(255);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "billing_tax_id" varchar(50);--> statement-breakpoint
ALTER TABLE "billing_accounts" ADD CONSTRAINT "billing_accounts_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_credits" ADD CONSTRAINT "billing_credits_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_payments" ADD CONSTRAINT "billing_payments_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_payments" ADD CONSTRAINT "billing_payments_plan_id_subscription_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."subscription_plans"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "billing_payments" ADD CONSTRAINT "billing_payments_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "billing_credits_company_idx" ON "billing_credits" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "billing_payments_company_idx" ON "billing_payments" USING btree ("company_id","created_at");--> statement-breakpoint
CREATE INDEX "billing_payments_status_idx" ON "billing_payments" USING btree ("status");--> statement-breakpoint
ALTER TABLE "company_subscriptions" ADD CONSTRAINT "company_subscriptions_next_plan_id_subscription_plans_id_fk" FOREIGN KEY ("next_plan_id") REFERENCES "public"."subscription_plans"("id") ON DELETE set null ON UPDATE no action;