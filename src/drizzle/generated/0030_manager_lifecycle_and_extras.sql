ALTER TYPE "public"."checklist_assignee" ADD VALUE 'manager';--> statement-breakpoint
CREATE TABLE "performance_objectives" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"cycle_id" uuid NOT NULL,
	"parent_id" uuid,
	"level" varchar(10) NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"created_by" uuid,
	"is_archived" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "one_on_one_agenda_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"one_on_one_id" uuid NOT NULL,
	"body" text NOT NULL,
	"added_by" uuid,
	"is_done" boolean DEFAULT false NOT NULL,
	"goal_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "one_on_one_private_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"one_on_one_id" uuid NOT NULL,
	"author_id" uuid NOT NULL,
	"body" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "one_on_ones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"manager_id" uuid NOT NULL,
	"report_id" uuid NOT NULL,
	"scheduled_for" timestamp with time zone NOT NULL,
	"status" varchar(20) DEFAULT 'scheduled' NOT NULL,
	"shared_notes" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "probation_reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"employee_id" uuid NOT NULL,
	"probation_end_date" date,
	"recommendation" varchar(10) NOT NULL,
	"new_end_date" date,
	"manager_note" text,
	"recommended_by" uuid,
	"recommended_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" varchar(20) DEFAULT 'awaiting_hr' NOT NULL,
	"decided_by" uuid,
	"decided_at" timestamp with time zone,
	"decision_note" text
);
--> statement-breakpoint
CREATE TABLE "attendance_corrections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"employee_id" uuid NOT NULL,
	"work_date" date NOT NULL,
	"attendance_record_id" uuid,
	"requested_clock_in" timestamp with time zone,
	"requested_clock_out" timestamp with time zone,
	"reason" text NOT NULL,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"decided_by" uuid,
	"decided_at" timestamp with time zone,
	"decision_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "termination_checklist_items" ADD COLUMN "assignee" varchar(20) DEFAULT 'hr' NOT NULL;--> statement-breakpoint
ALTER TABLE "employee_termination_checklist" ADD COLUMN "assignee" varchar(20) DEFAULT 'hr' NOT NULL;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN "calibrated_from" integer;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN "calibrated_by" uuid;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN "calibrated_at" timestamp;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN "calibration_reason" text;--> statement-breakpoint
ALTER TABLE "performance_assessments" ADD COLUMN "source_appraisal_id" uuid;--> statement-breakpoint
ALTER TABLE "performance_goals" ADD COLUMN "objective_id" uuid;--> statement-breakpoint
ALTER TABLE "performance_objectives" ADD CONSTRAINT "performance_objectives_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_objectives" ADD CONSTRAINT "performance_objectives_cycle_id_performance_cycles_id_fk" FOREIGN KEY ("cycle_id") REFERENCES "public"."performance_cycles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_objectives" ADD CONSTRAINT "performance_objectives_parent_id_performance_objectives_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."performance_objectives"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_objectives" ADD CONSTRAINT "performance_objectives_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_one_agenda_items" ADD CONSTRAINT "one_on_one_agenda_items_one_on_one_id_one_on_ones_id_fk" FOREIGN KEY ("one_on_one_id") REFERENCES "public"."one_on_ones"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_one_agenda_items" ADD CONSTRAINT "one_on_one_agenda_items_added_by_users_id_fk" FOREIGN KEY ("added_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_one_agenda_items" ADD CONSTRAINT "one_on_one_agenda_items_goal_id_performance_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."performance_goals"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_one_private_notes" ADD CONSTRAINT "one_on_one_private_notes_one_on_one_id_one_on_ones_id_fk" FOREIGN KEY ("one_on_one_id") REFERENCES "public"."one_on_ones"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_one_private_notes" ADD CONSTRAINT "one_on_one_private_notes_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_ones" ADD CONSTRAINT "one_on_ones_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_ones" ADD CONSTRAINT "one_on_ones_manager_id_employees_id_fk" FOREIGN KEY ("manager_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_ones" ADD CONSTRAINT "one_on_ones_report_id_employees_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "one_on_ones" ADD CONSTRAINT "one_on_ones_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "probation_reviews" ADD CONSTRAINT "probation_reviews_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "probation_reviews" ADD CONSTRAINT "probation_reviews_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "probation_reviews" ADD CONSTRAINT "probation_reviews_recommended_by_users_id_fk" FOREIGN KEY ("recommended_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "probation_reviews" ADD CONSTRAINT "probation_reviews_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_corrections" ADD CONSTRAINT "attendance_corrections_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_corrections" ADD CONSTRAINT "attendance_corrections_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_corrections" ADD CONSTRAINT "attendance_corrections_attendance_record_id_attendance_records_id_fk" FOREIGN KEY ("attendance_record_id") REFERENCES "public"."attendance_records"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_corrections" ADD CONSTRAINT "attendance_corrections_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "performance_objectives_company_cycle_idx" ON "performance_objectives" USING btree ("company_id","cycle_id");--> statement-breakpoint
CREATE INDEX "performance_objectives_parent_idx" ON "performance_objectives" USING btree ("parent_id");--> statement-breakpoint
CREATE INDEX "one_on_one_agenda_items_meeting_idx" ON "one_on_one_agenda_items" USING btree ("one_on_one_id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_on_one_private_notes_author_idx" ON "one_on_one_private_notes" USING btree ("one_on_one_id","author_id");--> statement-breakpoint
CREATE INDEX "one_on_ones_manager_idx" ON "one_on_ones" USING btree ("manager_id");--> statement-breakpoint
CREATE INDEX "one_on_ones_report_idx" ON "one_on_ones" USING btree ("report_id");--> statement-breakpoint
CREATE INDEX "one_on_ones_company_idx" ON "one_on_ones" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX "probation_reviews_company_status_idx" ON "probation_reviews" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "probation_reviews_employee_idx" ON "probation_reviews" USING btree ("employee_id");--> statement-breakpoint
CREATE INDEX "attendance_corrections_company_status_idx" ON "attendance_corrections" USING btree ("company_id","status");--> statement-breakpoint
CREATE INDEX "attendance_corrections_employee_idx" ON "attendance_corrections" USING btree ("employee_id");--> statement-breakpoint
ALTER TABLE "performance_goals" ADD CONSTRAINT "performance_goals_objective_id_performance_objectives_id_fk" FOREIGN KEY ("objective_id") REFERENCES "public"."performance_objectives"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "performance_assessments_source_appraisal_idx" ON "performance_assessments" USING btree ("source_appraisal_id");--> statement-breakpoint
CREATE INDEX "idx_goals_objective_id" ON "performance_goals" USING btree ("objective_id");