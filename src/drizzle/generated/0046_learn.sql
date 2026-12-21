CREATE TABLE "learning_answers" (
	"enrolment_id" uuid NOT NULL,
	"question_id" varchar(16) NOT NULL,
	"edition" varchar(20) NOT NULL,
	"first_try" boolean NOT NULL,
	"got_it" boolean NOT NULL,
	"tries" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "learning_answers_enrolment_id_question_id_pk" PRIMARY KEY("enrolment_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "learning_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"course_slug" varchar(60) NOT NULL,
	"audience" varchar(10) NOT NULL,
	"job_role_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"due_days" integer,
	"due_on" date,
	"remind" boolean DEFAULT true NOT NULL,
	"ask_again" boolean DEFAULT true NOT NULL,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"ended_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "learning_company_rules" (
	"company_id" uuid NOT NULL,
	"course_slug" varchar(60) NOT NULL,
	"lesson_code" varchar(12) NOT NULL,
	"values" jsonb NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "learning_company_rules_company_id_course_slug_lesson_code_pk" PRIMARY KEY("company_id","course_slug","lesson_code")
);
--> statement-breakpoint
CREATE TABLE "learning_enrolments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"course_slug" varchar(60) NOT NULL,
	"employee_id" uuid NOT NULL,
	"assignment_id" uuid,
	"assigned_on" date NOT NULL,
	"due_on" date NOT NULL,
	"remind" boolean DEFAULT true NOT NULL,
	"ask_again" boolean DEFAULT true NOT NULL,
	"completed_at" timestamp,
	"certificate_number" varchar(20),
	"soon_reminded_on" date,
	"late_reminded_on" date,
	"hr_reminded_on" date,
	"changes_told" text,
	"removed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "learning_progress" (
	"enrolment_id" uuid NOT NULL,
	"lesson_code" varchar(12) NOT NULL,
	"edition" varchar(20) NOT NULL,
	"completed_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "learning_progress_enrolment_id_lesson_code_pk" PRIMARY KEY("enrolment_id","lesson_code")
);
--> statement-breakpoint
CREATE TABLE "learning_suggestions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"user_id" uuid,
	"message" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "learning_answers" ADD CONSTRAINT "learning_answers_enrolment_id_learning_enrolments_id_fk" FOREIGN KEY ("enrolment_id") REFERENCES "public"."learning_enrolments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_assignments" ADD CONSTRAINT "learning_assignments_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_assignments" ADD CONSTRAINT "learning_assignments_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_company_rules" ADD CONSTRAINT "learning_company_rules_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_company_rules" ADD CONSTRAINT "learning_company_rules_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_enrolments" ADD CONSTRAINT "learning_enrolments_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_enrolments" ADD CONSTRAINT "learning_enrolments_employee_id_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_enrolments" ADD CONSTRAINT "learning_enrolments_assignment_id_learning_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "public"."learning_assignments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_progress" ADD CONSTRAINT "learning_progress_enrolment_id_learning_enrolments_id_fk" FOREIGN KEY ("enrolment_id") REFERENCES "public"."learning_enrolments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_suggestions" ADD CONSTRAINT "learning_suggestions_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "learning_suggestions" ADD CONSTRAINT "learning_suggestions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "learning_assignments_company_id_idx" ON "learning_assignments" USING btree ("company_id","course_slug");--> statement-breakpoint
CREATE UNIQUE INDEX "learning_enrolments_employee_course_uq" ON "learning_enrolments" USING btree ("employee_id","course_slug");--> statement-breakpoint
CREATE INDEX "learning_enrolments_company_id_idx" ON "learning_enrolments" USING btree ("company_id","course_slug");--> statement-breakpoint
CREATE UNIQUE INDEX "learning_enrolments_certificate_uq" ON "learning_enrolments" USING btree ("certificate_number");