import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateClockInOutDto } from './dto/create-clock-in-out.dto';
import {
  attendanceAdjustments,
  attendanceRecords,
  companyLocations,
} from 'src/drizzle/schema';
import { eq, and, or, isNull } from 'drizzle-orm';
import { holidays } from 'src/modules/leave/schema/holidays.schema';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { EmployeesService } from 'src/modules/core/employees/employees.service';
import { AttendanceSettingsService } from '../settings/attendance-settings.service';
import {
  EmployeeShiftsService,
  shiftKey,
} from '../employee-shifts/employee-shifts.service';
import type { User } from 'src/common/types/user.type';
import { ReportService } from '../report/report.service';
import { eachDayOfInterval, format } from 'date-fns';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import { AdjustAttendanceDto } from './dto/adjust-attendance.dto';
import { CacheService } from 'src/common/cache/cache.service';
import { employeeAllowedLocations } from 'src/modules/core/company/schema/employee-allowed-locations.schema';
import { addDaysKey, shiftOn, workDayOf } from '../lib/attendance-days';
import { workedBetween } from '../lib/worked-between';
import { WorkingHoursService } from './working-hours.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';

type DayStatus =
  | 'absent'
  | 'present'
  | 'late'
  | 'weekend'
  | 'holiday'
  | 'on_leave'
  // Not on the rota on a day others are.
  | 'day_off';

/**
 * Part of every cache key for results the attendance rules shape. Change it
 * when those rules change, so results cached under the old rules are ignored.
 */
const RULES = 'rules:nights-v3';
@Injectable()
export class ClockInOutService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
    private readonly employeesService: EmployeesService,
    private readonly attendanceSettingsService: AttendanceSettingsService,
    private readonly employeeShiftsService: EmployeeShiftsService,
    private readonly reportService: ReportService,
    private readonly cache: CacheService,
    private readonly scope: TeamScopeService,
    private readonly hours: WorkingHoursService,
  ) {}

  /** ---------- small helpers ---------- */
  private tags(companyId: string) {
    return [
      `company:${companyId}:attendance`,
      `company:${companyId}:attendance:records`,
      `company:${companyId}:attendance:dashboards`,
    ];
  }

  private pickTz(tz?: string): string {
    try {
      if (tz) {
        fromZonedTime('2000-01-01T00:00:00', tz);
        return tz;
      }
    } catch {}
    return process.env.DEFAULT_TZ || 'Africa/Lagos';
  }

  private isWithinRadius(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
    radiusInKm = 0.1,
  ) {
    const toRad = (v: number) => (v * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c <= radiusInKm;
  }

  /** Settings are stored as JSON, but older rows can hold "true" or "false". */
  private isOn(value: unknown) {
    return value === true || value === 'true';
  }

  /** A public holiday for the company, unless it's been made a working day. */
  private async isPublicHoliday(companyId: string, dayKey: string) {
    const [row] = await this.db
      .select({ id: holidays.id })
      .from(holidays)
      .where(
        and(
          or(eq(holidays.companyId, companyId), isNull(holidays.companyId)),
          eq(holidays.date, dayKey),
          eq(holidays.type, 'Public Holiday'),
          eq(holidays.isWorkingDayOverride, false),
        ),
      )
      .limit(1)
      .execute();
    return Boolean(row);
  }

  private getSettings(companyId: string) {
    return this.attendanceSettingsService.getAllAttendanceSettings(companyId);
  }

  /** ---------- location checks (cached) ---------- */
  async checkLocation(latitude: string, longitude: string, employee: any) {
    if (!employee) throw new BadRequestException('Employee not found');

    const lat = Number(latitude);
    const lon = Number(longitude);

    // 1) Validate coordinates
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new BadRequestException('Invalid latitude/longitude provided.');
    }

    // 2) Enforce rule: every employee must have an assigned MAIN office locationId
    if (!employee.locationId) {
      throw new BadRequestException(
        'No assigned office location for this employee. Please contact HR/admin.',
      );
    }

    // 3) Load ALL company locations once (cache)
    const officeLocations = await this.cache.getOrSetVersioned(
      employee.companyId,
      ['attendance', 'locations', 'all'],
      async () =>
        this.db
          .select()
          .from(companyLocations)
          .where(eq(companyLocations.companyId, employee.companyId))
          .execute(),
      { ttlSeconds: 300, tags: this.tags(employee.companyId) },
    );

    if (!officeLocations || officeLocations.length === 0) {
      throw new BadRequestException(
        'No company locations configured. Please contact admin.',
      );
    }

    // 4) Active locations only
    const activeLocations = officeLocations.filter((l) => l.isActive);

    // Fast lookup by id
    const activeById = new Map(activeLocations.map((l) => [l.id, l]));

    // 5) Assigned MAIN office must exist and be active
    const assigned = activeById.get(employee.locationId);
    if (!assigned) {
      throw new BadRequestException('Assigned office location not found.');
    }

    const isWithin = (loc: any) =>
      this.isWithinRadius(
        lat,
        lon,
        Number(loc.latitude),
        Number(loc.longitude),
      );

    // ---------------------------
    // RULE 1: Assigned MAIN office always allowed
    // ---------------------------
    if (isWithin(assigned)) return;

    // ---------------------------
    // RULE 2: Employee extra allowed work locations (max 2)
    // - Stored in employeeAllowedLocations join table
    // - Must belong to same company + be active
    // ---------------------------
    const maxExtraLocations = 2;

    // Pull the employee’s allowed location IDs
    const allowedRows = await this.db
      .select({ locationId: employeeAllowedLocations.locationId })
      .from(employeeAllowedLocations)
      .where(eq(employeeAllowedLocations.employeeId, employee.id))
      .execute();

    const allowedIdsLimited = allowedRows
      .map((r) => r.locationId)
      .filter(Boolean)
      .filter((id) => id !== employee.locationId) // don’t re-check primary
      .slice(0, maxExtraLocations);

    for (const id of allowedIdsLimited) {
      const loc = activeById.get(id);
      if (!loc) continue; // ignore stale ids (or throw if you prefer strict)
      if (isWithin(loc)) return;
    }

    // ---------------------------
    // RULE 3: Fallback to ANY active OFFICE location (keep your existing behavior)
    // ---------------------------
    for (const loc of activeLocations) {
      if (loc.locationType === 'OFFICE' && isWithin(loc)) return;
    }

    // Short error
    throw new BadRequestException('You are not at a valid company location.');
  }

  /** ---------- clock in/out ---------- */
  async clockIn(user: User, dto: CreateClockInOutDto) {
    const employee = await this.employeesService.findOneByUserId(user.id);
    const tz = this.pickTz(
      dto.tz ??
        (await this.attendanceSettingsService.getEmployeeTimeZone(
          employee.id,
          user.companyId,
        )),
    );
    const now = new Date(); // UTC
    const localDate = formatInTimeZone(now, tz, 'yyyy-MM-dd');

    if (await this.hours.recordOn(employee.id, user.companyId, localDate, tz)) {
      throw new BadRequestException('You have already clocked in today.');
    }

    // After midnight, someone late for last night's shift is on that one.
    const dayKey = await this.hours.dayForClockIn(
      employee.id,
      user.companyId,
      tz,
      now,
    );

    const settings = await this.getSettings(user.companyId);
    const forceClockIn = dto.forceClockIn ?? false;

    if (
      this.isOn(settings['block_on_holiday']) &&
      !forceClockIn &&
      (await this.isPublicHoliday(user.companyId, dayKey))
    ) {
      throw new BadRequestException('You cannot clock in on a public holiday.');
    }

    await this.checkLocation(dto.latitude, dto.longitude, employee);

    if (!forceClockIn) {
      const due = await this.hours.hoursOn(
        employee.id,
        user.companyId,
        dayKey,
        tz,
      );
      if (!due) {
        throw new BadRequestException(
          'You do not have an active shift assigned today.',
        );
      }
      if (now < due.earliest) {
        throw new BadRequestException(
          due.shift && !due.shift.allowEarlyClockIn
            ? 'You cannot clock in before your shift start time.'
            : 'You are clocking in too early.',
        );
      }
    }

    await this.db
      .insert(attendanceRecords)
      .values({
        companyId: user.companyId,
        employeeId: employee.id,
        clockIn: now,
        workDate: dayKey === localDate ? null : dayKey,
        createdAt: now,
        updatedAt: now,
      })
      .execute();

    await this.cache.bumpCompanyVersion(user.companyId);
    return 'Clocked in successfully.';
  }

  async clockOut(user: User, latitude: string, longitude: string, tz?: string) {
    const employee = await this.employeesService.findOneByUserId(user.id);
    const zone = this.pickTz(
      tz ??
        (await this.attendanceSettingsService.getEmployeeTimeZone(
          employee.id,
          user.companyId,
        )),
    );
    const now = new Date();
    const { record: attendance, dayKey } = await this.hours.current(
      employee.id,
      user.companyId,
      zone,
      now,
    );

    if (!attendance)
      throw new BadRequestException('You have not clocked in today.');
    if (attendance.clockOut)
      throw new BadRequestException('You have already clocked out.');

    await this.checkLocation(latitude, longitude, employee);

    const checkInTime = new Date(attendance.clockIn);
    const workDurationMinutes = Math.floor(
      (now.getTime() - checkInTime.getTime()) / 60000,
    );

    const s = await this.getSettings(user.companyId);
    let isLateArrival = false;
    let isEarlyDeparture = false;
    let overtimeMinutes = 0;

    const due = await this.hours.hoursOn(
      employee.id,
      user.companyId,
      dayKey,
      zone,
    );
    if (due) {
      isLateArrival =
        checkInTime.getTime() >
        due.start.getTime() + due.toleranceMinutes * 60000;
      isEarlyDeparture = now < due.end;
      if (now > due.end) {
        overtimeMinutes = Math.min(
          Math.floor((now.getTime() - due.end.getTime()) / 60000),
          due.overtimeUpTo,
        );
      }
    }

    // With half days allowed, leaving early after at least the half-day
    // length counts as a half day rather than an early departure.
    const halfDayHours = Number(s['half_day_duration'] ?? 4);
    const isHalfDay =
      this.isOn(s['allow_half_day']) &&
      isEarlyDeparture &&
      Number.isFinite(halfDayHours) &&
      halfDayHours > 0 &&
      workDurationMinutes >= halfDayHours * 60;
    if (isHalfDay) isEarlyDeparture = false;

    await this.db
      .update(attendanceRecords)
      .set({
        clockOut: now,
        workDurationMinutes,
        overtimeMinutes: overtimeMinutes ?? 0,
        isLateArrival,
        isEarlyDeparture,
        isHalfDay,
        updatedAt: now,
      })
      .where(eq(attendanceRecords.id, attendance.id))
      .execute();

    await this.cache.bumpCompanyVersion(user.companyId);
    return 'Clocked out successfully.';
  }

  /** ---------- status & dashboards ---------- */
  async getAttendanceStatus(
    employeeId: string,
    companyId: string,
    tz?: string,
  ) {
    const zone = this.pickTz(
      tz ??
        (await this.attendanceSettingsService.getEmployeeTimeZone(
          employeeId,
          companyId,
        )),
    );
    const { record } = await this.hours.current(employeeId, companyId, zone);
    if (!record) return { status: 'absent' as const };
    return {
      status: 'present' as const,
      checkInTime: record.clockIn,
      checkOutTime: record.clockOut ?? null,
    };
  }

  async getDailyDashboardStats(companyId: string) {
    // Keyed by the company's date, so a new day never gets yesterday's result.
    const today = formatInTimeZone(
      new Date(),
      await this.attendanceSettingsService.getCompanyTimeZone(companyId),
      'yyyy-MM-dd',
    );
    return this.cache.getOrSetVersioned(
      companyId,
      ['attendance', 'dashboard', 'daily', today, 'today', RULES],
      async () => {
        const summary =
          await this.reportService.getDailyAttendanceSummary(companyId);
        const { details, summaryList, metrics, dashboard } = summary;
        return { details, summaryList, metrics, ...dashboard };
      },
    );
  }

  async getDailyDashboardStatsByDate(companyId: string, date: string) {
    return this.cache.getOrSetVersioned(
      companyId,
      ['attendance', 'dashboard', 'daily', date, RULES],
      async () => {
        const summary = await this.reportService.getDailySummaryList(
          companyId,
          date,
        );
        return { summaryList: summary };
      },
    );
  }

  async getMonthlyDashboardStats(companyId: string, yearMonth: string) {
    return this.cache.getOrSetVersioned(
      companyId,
      ['attendance', 'dashboard', 'monthly', yearMonth, RULES],
      async () => {
        const detailed = await this.reportService.getMonthlyAttendanceSummary(
          companyId,
          yearMonth,
        );

        const totalEmployees = detailed.length;
        const [y, m] = yearMonth.split('-').map(Number);
        const daysInMonth = new Date(y, m, 0).getDate();

        const sums = detailed.reduce(
          (acc, r) => {
            acc.present += r.present;
            acc.late += r.late;
            acc.absent += r.absent;
            return acc;
          },
          { present: 0, late: 0, absent: 0 },
        );

        const attendanceRate =
          (
            ((sums.present + sums.late) /
              (Math.max(totalEmployees, 1) * daysInMonth)) *
            100
          ).toFixed(2) + '%';

        return {
          month: yearMonth,
          totalEmployees,
          attendanceRate,
          avgLatePerEmployee: +(
            sums.late / Math.max(totalEmployees, 1)
          ).toFixed(2),
          avgAbsentPerEmployee: +(
            sums.absent / Math.max(totalEmployees, 1)
          ).toFixed(2),
        };
      },
    );
  }

  /** ---------- per-day (cached) ---------- */
  async getEmployeeAttendanceByDate(
    employeeId: string,
    companyId: string,
    date: string,
  ): Promise<{
    date: string;
    checkInTime: string | null;
    checkOutTime: string | null;
    status: DayStatus;
    workDurationMinutes: number | null;
    overtimeMinutes: number;
    isLateArrival: boolean;
    isEarlyDeparture: boolean;
    isHalfDay: boolean;
  }> {
    const target = new Date(date).toISOString().split('T')[0];

    return this.cache.getOrSetVersioned(
      companyId,
      ['attendance', 'employee', employeeId, 'by-date', target, RULES],
      async () => {
        // The employee's day and times, not the server's (UTC).
        const tz = await this.attendanceSettingsService.getEmployeeTimeZone(
          employeeId,
          companyId,
        );
        const s = await this.getSettings(companyId);
        const useShifts = s['use_shifts'] ?? false;
        const defaultStartTimeStr = s['default_start_time'] ?? '09:00';
        const lateToleranceMins = Number(s['late_tolerance_minutes'] ?? 10);
        const endDefault = s['default_end_time'] ?? '17:00';

        const rec = await this.hours.recordOn(
          employeeId,
          companyId,
          target,
          tz,
        );

        if (!rec) {
          return {
            date: target,
            checkInTime: null,
            checkOutTime: null,
            status: 'absent',
            workDurationMinutes: null,
            overtimeMinutes: 0,
            isLateArrival: false,
            isEarlyDeparture: false,
            isHalfDay: false,
          };
        }

        let startTimeStr = defaultStartTimeStr;
        let endTimeStr = endDefault;
        let tolerance = lateToleranceMins;

        if (useShifts) {
          const shift =
            await this.employeeShiftsService.getActiveShiftForEmployee(
              employeeId,
              companyId,
              target,
            );
          if (shift) {
            startTimeStr = shift.startTime;
            endTimeStr = shift.endTime;
            tolerance = shift.lateToleranceMinutes ?? lateToleranceMins;
          }
        }

        const { start: shiftStart, end: shiftEnd } = shiftOn(
          target,
          startTimeStr,
          endTimeStr,
          tz,
        );
        const checkIn = new Date(rec.clockIn);
        const checkOut = rec.clockOut ? new Date(rec.clockOut) : null;

        const diffLate = (checkIn.getTime() - shiftStart.getTime()) / 60000;
        const isLateArrival = diffLate > tolerance;
        const isHalfDay = Boolean(rec.isHalfDay);
        const isEarlyDeparture =
          checkOut && !isHalfDay
            ? checkOut.getTime() < shiftEnd.getTime()
            : false;

        return {
          date: target,
          checkInTime: formatInTimeZone(checkIn, tz, 'HH:mm:ss'),
          checkOutTime: checkOut
            ? formatInTimeZone(checkOut, tz, 'HH:mm:ss')
            : null,
          status: checkIn ? (isLateArrival ? 'late' : 'present') : 'absent',
          workDurationMinutes: rec.workDurationMinutes,
          overtimeMinutes: rec.overtimeMinutes ?? 0,
          isLateArrival,
          isEarlyDeparture,
          isHalfDay,
        };
      },
    );
  }

  /** ---------- monthly (single-pass, cached) ---------- */
  async getEmployeeAttendanceByMonth(
    employeeId: string,
    companyId: string,
    yearMonth: string,
  ): Promise<{
    summaryList: Array<{
      date: string;
      checkInTime: string | null;
      checkOutTime: string | null;
      status: DayStatus;
      /** Clock-out can be the next day, so the times alone don't say. */
      workedMinutes?: number | null;
    }>;
  }> {
    const tz = await this.attendanceSettingsService.getEmployeeTimeZone(
      employeeId,
      companyId,
    );

    return this.cache.getOrSetVersioned(
      companyId,
      ['attendance', 'employee', employeeId, 'by-month-fast', yearMonth, RULES],
      async () => {
        const [y, m] = yearMonth.split('-').map(Number);

        const firstDay = `${yearMonth}-01`;
        const lastDay = `${yearMonth}-${String(
          new Date(y, m, 0).getDate(),
        ).padStart(2, '0')}`;

        const allDays = eachDayOfInterval({
          start: new Date(firstDay),
          end: new Date(lastDay),
        }).map((d) => format(d, 'yyyy-MM-dd'));

        const todayStr = formatInTimeZone(new Date(), tz, 'yyyy-MM-dd');
        const days = allDays.filter((d) => d <= todayStr);

        const recs = await this.db
          .select({
            clockIn: attendanceRecords.clockIn,
            clockOut: attendanceRecords.clockOut,
            workDate: attendanceRecords.workDate,
          })
          .from(attendanceRecords)
          .where(
            and(
              eq(attendanceRecords.employeeId, employeeId),
              eq(attendanceRecords.companyId, companyId),
              workedBetween(firstDay, lastDay, tz),
            ),
          )
          .execute();

        const byDay = new Map<string, (typeof recs)[number]>();
        for (const r of recs) {
          const key = workDayOf(r, tz);
          if (!byDay.has(key)) byDay.set(key, r);
        }

        const s = await this.getSettings(companyId);
        const useShifts = s['use_shifts'] ?? false;
        const defaultStart = s['default_start_time'] ?? '09:00';
        const defaultTol = Number(s['late_tolerance_minutes'] ?? 10);

        const [holidayKeys, leaveDays, rota] = await Promise.all([
          this.reportService.loadHolidayKeys(companyId, firstDay, lastDay),
          this.reportService.loadApprovedLeaveDays(companyId),
          this.reportService.loadRosteredByDay(companyId, firstDay, lastDay),
        ]);
        const onLeave = leaveDays.get(employeeId);

        // The month's shifts in one query, not one per rostered day.
        const shiftsByDay =
          useShifts && days.length
            ? await this.employeeShiftsService.getActiveShiftsForRange(
                companyId,
                [employeeId],
                days[0],
                days[days.length - 1],
              )
            : new Map();

        const out: {
          date: string;
          checkInTime: string | null;
          checkOutTime: string | null;
          status: DayStatus;
          workedMinutes?: number | null;
        }[] = [];

        for (const dateKey of days) {
          const rec = byDay.get(dateKey);

          const rostered = rota.get(dateKey);
          const isRostered = rostered?.has(employeeId) ?? false;
          const times = {
            checkInTime: rec
              ? formatInTimeZone(new Date(rec.clockIn), tz, 'HH:mm:ss')
              : null,
            checkOutTime: rec?.clockOut
              ? formatInTimeZone(new Date(rec.clockOut), tz, 'HH:mm:ss')
              : null,
            workedMinutes: rec?.clockOut
              ? Math.floor((+rec.clockOut - +rec.clockIn) / 60000)
              : null,
          };

          // A rostered shift always counts. Otherwise weekends are off, and
          // so is any day the rota has others on but not them.
          if (!isRostered) {
            const dayOfWeek = new Date(dateKey).getDay();
            if (dayOfWeek === 0 || dayOfWeek === 6) {
              out.push({ date: dateKey, ...times, status: 'weekend' });
              continue;
            }
            if (rostered) {
              out.push({ date: dateKey, ...times, status: 'day_off' });
              continue;
            }
          }

          let startStr = defaultStart;
          let tol = defaultTol;

          if (useShifts && isRostered) {
            const shift =
              shiftsByDay.get(shiftKey(employeeId, dateKey)) ?? null;
            if (shift) {
              startStr = shift.startTime;
              tol = shift.lateToleranceMinutes ?? tol;
            }
          }

          if (!rec) {
            out.push({
              date: dateKey,
              checkInTime: null,
              checkOutTime: null,
              // Rostered on a holiday still means they were due in.
              status: onLeave?.has(dateKey)
                ? 'on_leave'
                : holidayKeys.has(dateKey) && !isRostered
                  ? 'holiday'
                  : 'absent',
            });
            continue;
          }

          const shiftStartUtc = fromZonedTime(`${dateKey}T${startStr}`, tz);
          const lateBoundaryUtc = new Date(
            shiftStartUtc.getTime() + tol * 60000,
          );

          const isLate =
            new Date(rec.clockIn).getTime() > lateBoundaryUtc.getTime();
          out.push({
            date: dateKey,
            ...times,
            status: isLate ? 'late' : 'present',
          });
        }
        return { summaryList: out.reverse() };
      },
    );
  }

  /** ---------- adjustments ---------- */
  async adjustAttendanceRecord(
    dto: AdjustAttendanceDto,
    attendanceRecordId: string,
    user: User,
    ip: string,
  ) {
    const [target] = await this.db
      .select({
        employeeId: attendanceRecords.employeeId,
        workDate: attendanceRecords.workDate,
      })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.id, attendanceRecordId),
          eq(attendanceRecords.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!target) throw new BadRequestException('Attendance record not found.');
    await this.scope.assertCanSee(user, 'attendance', target.employeeId);

    await this.db
      .insert(attendanceAdjustments)
      .values({
        attendanceRecordId,
        adjustedClockIn: dto.adjustedClockIn
          ? new Date(dto.adjustedClockIn)
          : null,
        adjustedClockOut: dto.adjustedClockOut
          ? new Date(dto.adjustedClockOut)
          : null,
        reason: dto.reason,
        approvedBy: user.id,
        createdAt: new Date(),
      })
      .execute();

    const [attendanceRecord] = await this.db
      .select()
      .from(attendanceRecords)
      .where(eq(attendanceRecords.id, attendanceRecordId))
      .limit(1)
      .execute();

    if (!attendanceRecord)
      throw new BadRequestException('Attendance record not found.');

    // Still after midnight on last night's shift, or on its own day now.
    let workDate = target.workDate;
    if (workDate && dto.adjustedClockIn) {
      const tz = await this.attendanceSettingsService.getEmployeeTimeZone(
        target.employeeId,
        user.companyId,
      );
      const day = formatInTimeZone(
        new Date(dto.adjustedClockIn),
        tz,
        'yyyy-MM-dd',
      );
      if (day !== addDaysKey(workDate, 1)) workDate = null;
    }

    const clockIn = dto.adjustedClockIn
      ? new Date(dto.adjustedClockIn)
      : attendanceRecord.clockIn;
    const clockOut = dto.adjustedClockOut
      ? new Date(dto.adjustedClockOut)
      : attendanceRecord.clockOut;
    await this.db
      .update(attendanceRecords)
      .set({
        workDate,
        clockIn,
        clockOut,
        workDurationMinutes: clockOut
          ? Math.floor((clockOut.getTime() - clockIn.getTime()) / 60000)
          : null,
      })
      .where(eq(attendanceRecords.id, attendanceRecordId))
      .execute();

    await this.auditService.logAction({
      action: 'update',
      entity: 'Attendance',
      userId: user.id,
      ipAddress: ip,
      entityId: attendanceRecordId,
      details: 'Adjusted attendance record',
      changes: {
        attendanceRecordId,
        adjustedClockIn: dto.adjustedClockIn,
        adjustedClockOut: dto.adjustedClockOut,
        reason: dto.reason,
        approvedBy: user.id,
      },
    });

    await this.cache.bumpCompanyVersion(user.companyId);
    return 'Attendance record adjusted successfully.';
  }
}
