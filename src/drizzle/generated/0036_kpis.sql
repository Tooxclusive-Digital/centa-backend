ALTER TABLE "performance_goal_updates" ADD COLUMN IF NOT EXISTS "value" numeric(18, 2);--> statement-breakpoint
ALTER TABLE "performance_goals" ADD COLUMN IF NOT EXISTS "kpi_unit" varchar(16);--> statement-breakpoint
ALTER TABLE "performance_goals" ADD COLUMN IF NOT EXISTS "kpi_start" numeric(18, 2);--> statement-breakpoint
ALTER TABLE "performance_goals" ADD COLUMN IF NOT EXISTS "kpi_target" numeric(18, 2);--> statement-breakpoint
ALTER TABLE "performance_goals" ADD COLUMN IF NOT EXISTS "kpi_direction" varchar(10);