CREATE TABLE "company_values" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"name" varchar(60) NOT NULL,
	"description" varchar(200),
	"sort_order" integer DEFAULT 0 NOT NULL,
	"archived_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "announcements" ADD COLUMN "kind" varchar(20) DEFAULT 'announcement' NOT NULL;--> statement-breakpoint
ALTER TABLE "announcements" ADD COLUMN "subject_employee_id" uuid;--> statement-breakpoint
ALTER TABLE "announcements" ADD COLUMN "value_id" uuid;--> statement-breakpoint
ALTER TABLE "announcements" ADD COLUMN "feedback_id" uuid;--> statement-breakpoint
ALTER TABLE "announcements" ADD COLUMN "celebrated_on" date;--> statement-breakpoint
ALTER TABLE "employee_profiles" ADD COLUMN "hide_birthday" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "company_values" ADD CONSTRAINT "company_values_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "company_values_company_id_idx" ON "company_values" USING btree ("company_id");--> statement-breakpoint
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_subject_employee_id_employees_id_fk" FOREIGN KEY ("subject_employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_value_id_company_values_id_fk" FOREIGN KEY ("value_id") REFERENCES "public"."company_values"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "announcements" ADD CONSTRAINT "announcements_feedback_id_performance_feedback_id_fk" FOREIGN KEY ("feedback_id") REFERENCES "public"."performance_feedback"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "announcements_company_kind_idx" ON "announcements" USING btree ("company_id","kind");--> statement-breakpoint
CREATE INDEX "announcements_subject_employee_id_idx" ON "announcements" USING btree ("subject_employee_id");--> statement-breakpoint
CREATE UNIQUE INDEX "announcements_celebration_once_idx" ON "announcements" USING btree ("company_id","kind","subject_employee_id","celebrated_on");--> statement-breakpoint
-- Birthday posts made before kinds existed.
UPDATE "announcements" SET "kind" = 'birthday' WHERE "title" LIKE '🎂 Happy Birthday, %';
