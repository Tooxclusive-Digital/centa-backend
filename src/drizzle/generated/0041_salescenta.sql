CREATE TABLE "integration_outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"provider" varchar(32) NOT NULL,
	"kind" varchar(48) NOT NULL,
	"employee_id" uuid,
	"payload" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" varchar(12) DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"result" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "salescenta_choices" (
	"employee_id" uuid PRIMARY KEY NOT NULL,
	"company_id" uuid NOT NULL,
	"job_role_id" uuid,
	"role_name" varchar(64),
	"chosen_by" uuid,
	"chosen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "salescenta_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"employee_id" uuid NOT NULL,
	"salescenta_user_id" uuid NOT NULL,
	"role_name" varchar(64),
	"store_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"source" varchar(20) NOT NULL,
	"role_set_by_hand_at" timestamp with time zone,
	"linked_by" uuid,
	"linked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "salescenta_prompts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"employee_id" uuid NOT NULL,
	"kind" varchar(10) NOT NULL,
	"suggested_role" varchar(64),
	"suggested_store_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"reason" text,
	"status" varchar(12) DEFAULT 'open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"resolved_at" timestamp with time zone,
	"resolved_by" uuid
);
--> statement-breakpoint
CREATE TABLE "salescenta_role_patterns" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"job_role_id" uuid NOT NULL,
	"role_name" varchar(64),
	"set_by" uuid,
	"set_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "integration_outbox" ADD CONSTRAINT "integration_outbox_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "integration_outbox" ADD CONSTRAINT "integration_outbox_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_choices" ADD CONSTRAINT "salescenta_choices_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_choices" ADD CONSTRAINT "salescenta_choices_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_choices" ADD CONSTRAINT "salescenta_choices_job_role_id_job_roles_id_fk" FOREIGN KEY ("job_role_id") REFERENCES "public"."job_roles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_choices" ADD CONSTRAINT "salescenta_choices_chosen_by_users_id_fk" FOREIGN KEY ("chosen_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_links" ADD CONSTRAINT "salescenta_links_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_links" ADD CONSTRAINT "salescenta_links_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_links" ADD CONSTRAINT "salescenta_links_linked_by_users_id_fk" FOREIGN KEY ("linked_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_prompts" ADD CONSTRAINT "salescenta_prompts_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_prompts" ADD CONSTRAINT "salescenta_prompts_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_prompts" ADD CONSTRAINT "salescenta_prompts_resolved_by_users_id_fk" FOREIGN KEY ("resolved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_role_patterns" ADD CONSTRAINT "salescenta_role_patterns_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_role_patterns" ADD CONSTRAINT "salescenta_role_patterns_job_role_id_job_roles_id_fk" FOREIGN KEY ("job_role_id") REFERENCES "public"."job_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "salescenta_role_patterns" ADD CONSTRAINT "salescenta_role_patterns_set_by_users_id_fk" FOREIGN KEY ("set_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "integration_outbox_pending_idx" ON "integration_outbox" USING btree ("status","created_at") WHERE "integration_outbox"."status" = 'pending';--> statement-breakpoint
CREATE INDEX "integration_outbox_employee_idx" ON "integration_outbox" USING btree ("employee_id","kind");--> statement-breakpoint
CREATE INDEX "salescenta_choices_company_idx" ON "salescenta_choices" USING btree ("company_id","job_role_id");--> statement-breakpoint
CREATE UNIQUE INDEX "salescenta_links_employee_uq" ON "salescenta_links" USING btree ("employee_id");--> statement-breakpoint
CREATE UNIQUE INDEX "salescenta_links_user_uq" ON "salescenta_links" USING btree ("company_id","salescenta_user_id");--> statement-breakpoint
CREATE INDEX "salescenta_prompts_open_idx" ON "salescenta_prompts" USING btree ("company_id","status") WHERE "salescenta_prompts"."status" = 'open';--> statement-breakpoint
CREATE UNIQUE INDEX "salescenta_role_patterns_uq" ON "salescenta_role_patterns" USING btree ("company_id","job_role_id");