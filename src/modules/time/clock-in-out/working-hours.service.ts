import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq } from 'drizzle-orm';
import { formatInTimeZone } from 'date-fns-tz';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import { EmployeeShiftsService } from '../employee-shifts/employee-shifts.service';
import { addDaysKey, endsNextDay, shiftOn } from '../lib/attendance-days';
import { workedBetween } from '../lib/worked-between';
import { attendanceRecords } from '../schema/attendance-records.schema';
import { AttendanceSettingsService } from '../settings/attendance-settings.service';

/** How long after a night shift ends someone can still clock out of it. */
const CLOCK_OUT_WITHIN_MS = 8 * 60 * 60_000;

/**
 * The hours someone is due to work on a day, and which day the clock is on:
 * a shift that runs past midnight stays on the day it started.
 */
@Injectable()
export class WorkingHoursService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly settings: AttendanceSettingsService,
    private readonly shifts: EmployeeShiftsService,
  ) {}

  /** Their shift, or the company's usual hours. Null: shifts are on and they have none. */
  async hoursOn(
    employeeId: string,
    companyId: string,
    dayKey: string,
    tz: string,
  ) {
    const s = await this.settings.getAllAttendanceSettings(companyId);
    if (s['use_shifts'] ?? false) {
      const shift = await this.shifts.getActiveShiftForEmployee(
        employeeId,
        companyId,
        dayKey,
      );
      if (!shift) return null;
      const { start, end } = shiftOn(
        dayKey,
        shift.startTime,
        shift.endTime,
        tz,
      );
      const early = shift.allowEarlyClockIn
        ? (shift.earlyClockInMinutes ?? 0)
        : 0;
      return {
        start,
        end,
        earliest: new Date(start.getTime() - early * 60_000),
        overnight: endsNextDay(shift.startTime, shift.endTime),
        toleranceMinutes: shift.lateToleranceMinutes ?? 10,
        // Time after the shift only counts up to its late clock-out
        // allowance, and not at all when late clock-out is off.
        overtimeUpTo: shift.allowLateClockOut
          ? Math.max(shift.lateClockOutMinutes ?? 0, 0)
          : 0,
        shift,
      };
    }

    const startTime: string = s['default_start_time'] ?? '09:00';
    const endTime: string = s['default_end_time'] ?? '17:00';
    const window = Number(s['early_clock_in_window_minutes'] ?? 15);
    const { start, end } = shiftOn(dayKey, startTime, endTime, tz);
    return {
      start,
      end,
      earliest: new Date(
        start.getTime() - (Number.isFinite(window) ? window : 15) * 60_000,
      ),
      overnight: endsNextDay(startTime, endTime),
      toleranceMinutes: parseInt(s['late_tolerance_minutes'] ?? '10', 10),
      overtimeUpTo: Infinity,
      shift: null,
    };
  }

  /** Their clock-in that counts on a day. */
  async recordOn(
    employeeId: string,
    companyId: string,
    dayKey: string,
    tz: string,
  ) {
    const [record] = await this.db
      .select()
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.employeeId, employeeId),
          eq(attendanceRecords.companyId, companyId),
          workedBetween(dayKey, dayKey, tz),
        ),
      )
      .orderBy(asc(attendanceRecords.clockIn))
      .limit(1)
      .execute();
    return record ?? null;
  }

  /** The day a clock-in counts on: last night's shift while it's still running, else today. */
  async dayForClockIn(
    employeeId: string,
    companyId: string,
    tz: string,
    now: Date,
  ) {
    const today = formatInTimeZone(now, tz, 'yyyy-MM-dd');
    const yesterday = addDaysKey(today, -1);
    const last = await this.hoursOn(employeeId, companyId, yesterday, tz);
    if (!last?.overnight || now >= last.end) return today;
    if (await this.recordOn(employeeId, companyId, yesterday, tz)) return today;
    const due = await this.hoursOn(employeeId, companyId, today, tz);
    return due && now >= due.earliest ? today : yesterday;
  }

  /**
   * The clock-in they're on now, and its day: today's, or last night's when
   * that shift ran past midnight and they haven't clocked out of it. One left
   * open on an ordinary day stays open, for a correction to fix.
   */
  async current(
    employeeId: string,
    companyId: string,
    tz: string,
    now = new Date(),
  ) {
    const today = formatInTimeZone(now, tz, 'yyyy-MM-dd');
    const record = await this.recordOn(employeeId, companyId, today, tz);
    if (record) return { record, dayKey: today };

    const yesterday = addDaysKey(today, -1);
    const last = await this.hoursOn(employeeId, companyId, yesterday, tz);
    if (
      last?.overnight &&
      now.getTime() <= last.end.getTime() + CLOCK_OUT_WITHIN_MS
    ) {
      const open = await this.recordOn(employeeId, companyId, yesterday, tz);
      if (open && !open.clockOut) return { record: open, dayKey: yesterday };
    }
    return { record: null, dayKey: today };
  }
}
