import {
  pgTable,
  uuid,
  date,
  timestamp,
  integer,
  boolean,
  index,
} from 'drizzle-orm/pg-core';
import { companies } from 'src/drizzle/schema';
import { employees } from 'src/drizzle/schema';

export const attendanceRecords = pgTable(
  'attendance_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),

    employeeId: uuid('employee_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),

    clockIn: timestamp('clock_in').notNull(),
    clockOut: timestamp('clock_out'), // null until employee clocks out

    /**
     * The day this counts on, when it isn't the day of the clock-in: someone
     * who starts last night's shift late, after midnight.
     */
    workDate: date('work_date'),

    workDurationMinutes: integer('work_duration_minutes'), // calculated on clock-out
    overtimeMinutes: integer('overtime_minutes').default(0), // if any overtime detected

    isLateArrival: boolean('is_late_arrival').default(false),
    isEarlyDeparture: boolean('is_early_departure').default(false),
    // A short day of at least the company's half-day length, when allowed.
    isHalfDay: boolean('is_half_day').default(false),

    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (t) => [
    index('attendance_records_company_id_idx').on(t.companyId),
    index('attendance_records_employee_id_idx').on(t.employeeId),
    index('attendance_records_clock_in_idx').on(t.clockIn),
    index('attendance_records_clock_out_idx').on(t.clockOut),
    index('attendance_records_created_at_idx').on(t.createdAt),
    // Reporting queries filter by company over a clock-in date range; the
    // single-column indexes above force a filter step after the index scan.
    index('attendance_records_company_clock_in_idx').on(t.companyId, t.clockIn),
    // One person's day or month: every clock-in and out, and their timesheet.
    index('attendance_records_employee_clock_in_idx').on(
      t.employeeId,
      t.clockIn,
    ),
  ],
);
