CREATE INDEX IF NOT EXISTS "idx_goals_parent_goal_id" ON "performance_goals" USING btree ("parent_goal_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "one_on_one_agenda_items_goal_idx" ON "one_on_one_agenda_items" USING btree ("goal_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "one_on_ones_status_scheduled_idx" ON "one_on_ones" USING btree ("status","scheduled_for");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "attendance_records_employee_clock_in_idx" ON "attendance_records" USING btree ("employee_id","clock_in");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "employee_shifts_employee_shift_date_idx" ON "employee_shifts" USING btree ("employee_id","shift_date");