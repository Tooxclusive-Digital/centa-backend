CREATE TABLE IF NOT EXISTS "performance_feedback_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"requester_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"responder_id" uuid NOT NULL,
	"goal_id" uuid,
	"message" text,
	"status" varchar(16) DEFAULT 'pending' NOT NULL,
	"feedback_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"answered_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "performance_feedback" ADD COLUMN IF NOT EXISTS "body" text;--> statement-breakpoint
ALTER TABLE "performance_feedback" ADD COLUMN IF NOT EXISTS "kind" varchar(16);--> statement-breakpoint
ALTER TABLE "performance_feedback" ADD COLUMN IF NOT EXISTS "goal_id" uuid;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "performance_feedback_requests" ADD CONSTRAINT "performance_feedback_requests_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "performance_feedback_requests" ADD CONSTRAINT "performance_feedback_requests_requester_id_users_id_fk" FOREIGN KEY ("requester_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "performance_feedback_requests" ADD CONSTRAINT "performance_feedback_requests_subject_id_employees_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "performance_feedback_requests" ADD CONSTRAINT "performance_feedback_requests_responder_id_employees_id_fk" FOREIGN KEY ("responder_id") REFERENCES "public"."employees"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "performance_feedback_requests" ADD CONSTRAINT "performance_feedback_requests_goal_id_performance_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."performance_goals"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "performance_feedback_requests" ADD CONSTRAINT "performance_feedback_requests_feedback_id_performance_feedback_id_fk" FOREIGN KEY ("feedback_id") REFERENCES "public"."performance_feedback"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "feedback_requests_responder_idx" ON "performance_feedback_requests" USING btree ("responder_id","status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "feedback_requests_requester_idx" ON "performance_feedback_requests" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "feedback_requests_goal_idx" ON "performance_feedback_requests" USING btree ("goal_id");--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "performance_feedback" ADD CONSTRAINT "performance_feedback_goal_id_performance_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."performance_goals"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_feedback_goal_id" ON "performance_feedback" USING btree ("goal_id");