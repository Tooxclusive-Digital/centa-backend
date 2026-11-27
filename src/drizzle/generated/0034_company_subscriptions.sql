DO $$ BEGIN
 CREATE TYPE "public"."billing_cycle" AS ENUM('monthly', 'quarterly', 'semiannual', 'annual');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 CREATE TYPE "public"."subscription_status" AS ENUM('trialing', 'active', 'past_due', 'cancelled');
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "subscription_plans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" varchar(50) NOT NULL,
	"name" varchar(100) NOT NULL,
	"rank" integer NOT NULL,
	"price_per_employee_ngn" integer,
	"minimum_monthly_ngn" integer,
	"modules" text[] DEFAULT '{}'::text[] NOT NULL,
	"is_public" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subscription_plans_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "company_subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"plan_id" uuid NOT NULL,
	"status" "subscription_status" DEFAULT 'trialing' NOT NULL,
	"billing_cycle" "billing_cycle" DEFAULT 'monthly' NOT NULL,
	"amount_ngn" integer,
	"trial_ends_at" timestamp with time zone,
	"current_period_start" timestamp with time zone,
	"current_period_end" timestamp with time zone,
	"renewal_notice_for" timestamp with time zone,
	"renewal_notice_stage" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "company_subscriptions_company_id_unique" UNIQUE("company_id")
);
--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "billing_email" varchar(255);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "billing_contact_name" varchar(255);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "billing_phone" varchar(20);--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "billing_address" varchar(500);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "company_subscriptions" ADD CONSTRAINT "company_subscriptions_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "company_subscriptions" ADD CONSTRAINT "company_subscriptions_plan_id_subscription_plans_id_fk" FOREIGN KEY ("plan_id") REFERENCES "public"."subscription_plans"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "company_subscriptions_status_idx" ON "company_subscriptions" USING btree ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "company_subscriptions_plan_idx" ON "company_subscriptions" USING btree ("plan_id");--> statement-breakpoint
-- The plans. Prices are naira per active employee per month, with a
-- minimum monthly fee; Enterprise is priced by agreement. Change them later
-- through PATCH /platform/billing/plans/:key, not here.
INSERT INTO "subscription_plans" ("key", "name", "rank", "price_per_employee_ngn", "minimum_monthly_ngn", "modules")
VALUES
  ('starter', 'Starter', 1, 800, 15000, '{}'::text[]),
  ('growth', 'Growth', 2, 1500, 35000, '{payroll,expenses,assets}'::text[]),
  ('pro', 'Pro', 3, 2500, 60000, '{payroll,expenses,assets,performance,recruitment,benefits}'::text[]),
  ('enterprise', 'Enterprise', 4, NULL, NULL, '{payroll,expenses,assets,performance,recruitment,benefits}'::text[])
ON CONFLICT ("key") DO NOTHING;--> statement-breakpoint
-- Every existing company goes on Starter, and its subscription expires at
-- the end of this month, Lagos time. Renewal notices go to those with a
-- billing email; companies that sign up from now get the 21-day trial.
INSERT INTO "company_subscriptions" ("company_id", "plan_id", "status", "current_period_start", "current_period_end")
SELECT c."id",
       (SELECT p."id" FROM "subscription_plans" p WHERE p."key" = 'starter'),
       'active',
       now(),
       (date_trunc('month', now() AT TIME ZONE 'Africa/Lagos') + interval '1 month' - interval '1 second') AT TIME ZONE 'Africa/Lagos'
FROM "companies" c
ON CONFLICT ("company_id") DO NOTHING;
