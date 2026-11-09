CREATE TABLE "performance_shared_task_results" (
	"shared_task_id" uuid PRIMARY KEY NOT NULL,
	"company_id" uuid NOT NULL,
	"rating" integer NOT NULL,
	"comment" text,
	"rated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "performance_task_ratings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"assessment_id" uuid NOT NULL,
	"goal_id" uuid NOT NULL,
	"rating" integer NOT NULL,
	"comment" text,
	"rated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN "suggested_score" integer;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN "score_adjustment_reason" text;--> statement-breakpoint
ALTER TABLE "performance_goals" ADD COLUMN "shared_task_id" uuid;--> statement-breakpoint
ALTER TABLE "performance_shared_task_results" ADD CONSTRAINT "performance_shared_task_results_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_shared_task_results" ADD CONSTRAINT "performance_shared_task_results_rated_by_users_id_fk" FOREIGN KEY ("rated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_task_ratings" ADD CONSTRAINT "performance_task_ratings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_task_ratings" ADD CONSTRAINT "performance_task_ratings_assessment_id_performance_assessments_id_fk" FOREIGN KEY ("assessment_id") REFERENCES "public"."performance_assessments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_task_ratings" ADD CONSTRAINT "performance_task_ratings_goal_id_performance_goals_id_fk" FOREIGN KEY ("goal_id") REFERENCES "public"."performance_goals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "performance_task_ratings" ADD CONSTRAINT "performance_task_ratings_rated_by_users_id_fk" FOREIGN KEY ("rated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "performance_shared_task_results_company_idx" ON "performance_shared_task_results" USING btree ("company_id");--> statement-breakpoint
CREATE UNIQUE INDEX "performance_task_ratings_assessment_goal_idx" ON "performance_task_ratings" USING btree ("assessment_id","goal_id");--> statement-breakpoint
CREATE INDEX "performance_task_ratings_goal_idx" ON "performance_task_ratings" USING btree ("goal_id");--> statement-breakpoint
CREATE INDEX "idx_goals_shared_task_id" ON "performance_goals" USING btree ("shared_task_id");