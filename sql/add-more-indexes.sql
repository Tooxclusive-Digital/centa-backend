-- Composite indexes for lookups that grow every day. Each one replaces
-- "find by person, then filter by date" with a direct lookup.
--
-- Builds each index without blocking writes (CONCURRENTLY), so it is safe
-- while people use the app. That also means it can't run inside a
-- transaction: run the file as is, not wrapped in BEGIN/COMMIT.
--
-- Safe to run again. Afterwards the drizzle migration 0035 does nothing.
--
--   psql "$DATABASE_URL" -f sql/add-more-indexes.sql

-- One person's day or month of clock-ins: every clock-in and out, and
-- their timesheet.
CREATE INDEX CONCURRENTLY IF NOT EXISTS attendance_records_employee_clock_in_idx
  ON attendance_records USING btree (employee_id, clock_in);

-- One person's shift on a day, checked at every clock-in.
CREATE INDEX CONCURRENTLY IF NOT EXISTS employee_shifts_employee_shift_date_idx
  ON employee_shifts USING btree (employee_id, shift_date);

-- One-to-one reminders: scheduled meetings in a time window, every five
-- minutes.
CREATE INDEX CONCURRENTLY IF NOT EXISTS one_on_ones_status_scheduled_idx
  ON one_on_ones USING btree (status, scheduled_for);

-- Columns that point at a task. Deleting a task clears them, which scans
-- the whole table for each deleted task without these.
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_goals_parent_goal_id
  ON performance_goals USING btree (parent_goal_id);
CREATE INDEX CONCURRENTLY IF NOT EXISTS one_on_one_agenda_items_goal_idx
  ON one_on_one_agenda_items USING btree (goal_id);

-- A failed CONCURRENTLY build leaves an INVALID index behind. This lists
-- any; drop and re-run if it shows a row.
SELECT indexrelid::regclass AS invalid_index
FROM pg_index
WHERE NOT indisvalid
  AND indexrelid::regclass::text IN (
    'attendance_records_employee_clock_in_idx',
    'employee_shifts_employee_shift_date_idx',
    'one_on_ones_status_scheduled_idx',
    'idx_goals_parent_goal_id',
    'one_on_one_agenda_items_goal_idx'
  );
