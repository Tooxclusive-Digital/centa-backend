import {
  date,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { companies, employees, users } from 'src/drizzle/schema';

import { attendanceRecords } from './attendance-records.schema';

/** "My clock-in was wrong": the employee asks, their line manager decides. */
export const attendanceCorrections = pgTable(
  'attendance_corrections',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    companyId: uuid('company_id')
      .notNull()
      .references(() => companies.id, { onDelete: 'cascade' }),
    employeeId: uuid('employee_id')
      .notNull()
      .references(() => employees.id, { onDelete: 'cascade' }),
    workDate: date('work_date').notNull(),
    // Empty when they forgot to clock in at all.
    attendanceRecordId: uuid('attendance_record_id').references(
      () => attendanceRecords.id,
      { onDelete: 'set null' },
    ),
    requestedClockIn: timestamp('requested_clock_in', { withTimezone: true }),
    requestedClockOut: timestamp('requested_clock_out', { withTimezone: true }),
    reason: text('reason').notNull(),
    // pending | approved | rejected
    status: varchar('status', { length: 20 }).notNull().default('pending'),
    decidedBy: uuid('decided_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
    decisionNote: text('decision_note'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index('attendance_corrections_company_status_idx').on(
      t.companyId,
      t.status,
    ),
    index('attendance_corrections_employee_idx').on(t.employeeId),
  ],
);
