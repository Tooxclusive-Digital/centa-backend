CREATE TABLE IF NOT EXISTS "support_access_grants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"account_user_id" uuid NOT NULL,
	"requested_by_admin_id" uuid NOT NULL,
	"reason" text NOT NULL,
	"token_hash" text NOT NULL,
	"consent_expires_at" timestamp NOT NULL,
	"consented_at" timestamp,
	"session_expires_at" timestamp,
	"denied_at" timestamp,
	"revoked_at" timestamp,
	"last_resumed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "support_access_grants" ADD CONSTRAINT "support_access_grants_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "support_access_grants" ADD CONSTRAINT "support_access_grants_account_user_id_users_id_fk" FOREIGN KEY ("account_user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "support_access_grants" ADD CONSTRAINT "support_access_grants_requested_by_admin_id_platform_admins_id_fk" FOREIGN KEY ("requested_by_admin_id") REFERENCES "public"."platform_admins"("id") ON DELETE restrict ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "uq_support_access_grants_token_hash" ON "support_access_grants" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_support_access_grants_company" ON "support_access_grants" USING btree ("company_id","created_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_support_access_grants_admin" ON "support_access_grants" USING btree ("requested_by_admin_id");