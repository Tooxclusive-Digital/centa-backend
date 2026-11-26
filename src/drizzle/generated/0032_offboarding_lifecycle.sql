ALTER TABLE "termination_checklist_items" ADD COLUMN IF NOT EXISTS "due_offset_days" integer;--> statement-breakpoint
ALTER TABLE "employee_termination_checklist" ADD COLUMN IF NOT EXISTS "due_offset_days" integer;--> statement-breakpoint
ALTER TABLE "employee_termination_checklist" ADD COLUMN IF NOT EXISTS "completed_by" uuid;--> statement-breakpoint
ALTER TABLE "termination_sessions" ADD COLUMN IF NOT EXISTS "applied_at" timestamp;--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "employee_termination_checklist" ADD CONSTRAINT "employee_termination_checklist_completed_by_users_id_fk" FOREIGN KEY ("completed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint
UPDATE "employees" e
SET "employment_end_date" = left(ts."termination_date", 10)::date
FROM "termination_sessions" ts
WHERE ts."employee_id" = e."id"
  AND ts."status" = 'completed'
  AND ts."applied_at" IS NULL
  AND ts."termination_date" ~ '^\d{4}-\d{2}-\d{2}'
  AND e."employment_status" = 'inactive'
  AND e."employment_end_date" IS NULL;--> statement-breakpoint
UPDATE "termination_sessions"
SET "applied_at" = coalesce("completed_at", now())
WHERE "status" = 'completed' AND "applied_at" IS NULL;
