ALTER TABLE "employee_compensations" ADD COLUMN IF NOT EXISTS "annual_rent" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN IF NOT EXISTS "employee_signed_at" timestamp;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN IF NOT EXISTS "employee_signed_by" uuid;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN IF NOT EXISTS "reviewer_signed_at" timestamp;--> statement-breakpoint
ALTER TABLE "performance_assessment_conclusions" ADD COLUMN IF NOT EXISTS "reviewer_signed_by" uuid;--> statement-breakpoint
ALTER TABLE "performance_goals" ADD COLUMN IF NOT EXISTS "visibility" "performance_visibility";--> statement-breakpoint
ALTER TABLE "performance_review_questions" ADD COLUMN IF NOT EXISTS "options" jsonb;--> statement-breakpoint
ALTER TABLE "attendance_records" ADD COLUMN IF NOT EXISTS "is_half_day" boolean DEFAULT false;