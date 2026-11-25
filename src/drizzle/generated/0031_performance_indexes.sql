CREATE INDEX IF NOT EXISTS "idx_company_id_ytd_payroll" ON "payroll_ytd" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "performance_assessments_reviewee_idx" ON "performance_assessments" USING btree ("reviewee_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "performance_assessments_reviewer_idx" ON "performance_assessments" USING btree ("reviewer_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_feedback_company_id" ON "performance_feedback" USING btree ("company_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "performance_goal_updates_goal_idx" ON "performance_goal_updates" USING btree ("goal_id","created_at");