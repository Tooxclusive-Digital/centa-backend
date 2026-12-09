import { Injectable, Inject } from '@nestjs/common';
import type { db } from 'src/drizzle/types/drizzle';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  eachDayOfInterval,
  format,
  parseISO,
  subDays,
  startOfMonth,
  endOfMonth,
} from 'date-fns';
import { eq, gte, lte, and, or, sql, isNull } from 'drizzle-orm';
import {
  EmployeeShiftsService,
  shiftKey,
} from '../employee-shifts/employee-shifts.service';
import { AttendanceSettingsService } from '../settings/attendance-settings.service';
import { holidays } from 'src/modules/leave/schema/holidays.schema';
import { attendanceRecords, employeeShifts, shifts } from '../schema';
import { EmployeesService } from 'src/modules/core/employees/employees.service';
import { LeaveRequestService } from 'src/modules/leave/request/leave-request.service';
import { DepartmentService } from 'src/modules/core/department/department.service';
import { companyLocations, employees } from 'src/drizzle/schema';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import {
  dayKeysBetween,
  isWeekendKey,
  workingDayKeys,
  zonedTimeOn,
} from '../lib/attendance-days';
import { AT_WORK_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';

type DailyStatus =
  | 'absent'
  | 'present'
  | 'late'
  | 'weekend'
  | 'holiday'
  | 'on_leave';

/** Expected at work: on leave isn't absent. */
const atWork = (status: string | null) =>
  (AT_WORK_EMPLOYMENT_STATUSES as readonly string[]).includes(status ?? '');

@Injectable()
export class ReportService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly attendanceSettingsService: AttendanceSettingsService,
    private readonly employeeShiftsService: EmployeeShiftsService,
    private readonly employeesService: EmployeesService,
    private readonly leaveRequestService: LeaveRequestService,
    private readonly departmentsService: DepartmentService,
  ) {}

  companyTz(companyId: string) {
    return this.attendanceSettingsService.getCompanyTimeZone(companyId);
  }

  /**
   * Who the rota has working each day: day key -> employee IDs. Days with no
   * shifts at all aren't in the map, so on those days everyone is expected.
   */
  async loadRosteredByDay(companyId: string, fromKey: string, toKey: string) {
    const rows = await this.db
      .select({
        employeeId: employeeShifts.employeeId,
        day: employeeShifts.shiftDate,
      })
      .from(employeeShifts)
      .where(
        and(
          eq(employeeShifts.companyId, companyId),
          eq(employeeShifts.isDeleted, false),
          sql`${employeeShifts.shiftId} IS NOT NULL`,
          gte(employeeShifts.shiftDate, fromKey),
          lte(employeeShifts.shiftDate, toKey),
        ),
      )
      .execute();

    const byDay = new Map<string, Set<string>>();
    for (const row of rows) {
      const day = String(row.day).slice(0, 10);
      const people = byDay.get(day) ?? new Set<string>();
      people.add(row.employeeId);
      byDay.set(day, people);
    }
    return byDay;
  }

  /** The company's own holidays and public ones, as yyyy-MM-dd keys. */
  async loadHolidayKeys(companyId: string, fromKey: string, toKey: string) {
    const rows = await this.db
      .select({ date: holidays.date })
      .from(holidays)
      .where(
        and(
          or(eq(holidays.companyId, companyId), isNull(holidays.companyId)),
          gte(holidays.date, fromKey),
          lte(holidays.date, toKey),
        ),
      )
      .execute();
    return new Set(rows.map((h) => String(h.date).slice(0, 10)));
  }

  /** employeeId -> days on approved leave. */
  async loadApprovedLeaveDays(companyId: string) {
    const requests = await this.leaveRequestService.findAll(companyId);
    const days = new Map<string, Set<string>>();

    for (const request of requests) {
      if (String(request.status).toLowerCase() !== 'approved') continue;
      const keys = dayKeysBetween(
        String(request.startDate).slice(0, 10),
        String(request.endDate).slice(0, 10),
      );
      const employeeDays = days.get(request.employeeId) ?? new Set<string>();
      keys.forEach((key) => employeeDays.add(key));
      days.set(request.employeeId, employeeDays);
    }
    return days;
  }

  /** When someone counts as late on a day: their shift if they have one. */
  /** When someone is due in on a day: their shift's start, else the default. */
  private async startFor(
    employeeId: string,
    companyId: string,
    dayKey: string,
    settings: Record<string, any>,
    /** Shifts already loaded for this day (getActiveShiftsForRange). */
    shiftsByDay?: Map<
      string,
      { startTime: string; lateToleranceMinutes: number | null } | null
    >,
  ) {
    let startTime: string = settings['default_start_time'] ?? '09:00';
    let tolerance = Number(settings['late_tolerance_minutes'] ?? 10);

    if (settings['use_shifts'] ?? false) {
      const shift = shiftsByDay
        ? (shiftsByDay.get(shiftKey(employeeId, dayKey)) ?? null)
        : await this.employeeShiftsService.getActiveShiftForEmployee(
            employeeId,
            companyId,
            dayKey,
          );
      if (shift) {
        startTime = shift.startTime;
        tolerance = shift.lateToleranceMinutes ?? tolerance;
      }
    }
    return { startTime, tolerance };
  }

  private async lateBoundaryFor(
    employeeId: string,
    companyId: string,
    dayKey: string,
    tz: string,
    settings: Record<string, any>,
    shiftsByDay?: Map<
      string,
      { startTime: string; lateToleranceMinutes: number | null } | null
    >,
  ) {
    const { startTime, tolerance } = await this.startFor(
      employeeId,
      companyId,
      dayKey,
      settings,
      shiftsByDay,
    );
    return zonedTimeOn(dayKey, startTime, tz).getTime() + tolerance * 60000;
  }

  async getDailyAttendanceSummary(companyId: string) {
    const tz = await this.companyTz(companyId);

    // ---- day keys in company TZ ----
    const todayKey = formatInTimeZone(new Date(), tz, 'yyyy-MM-dd');
    const yesterdayKey = formatInTimeZone(
      new Date(Date.now() - 86400000),
      tz,
      'yyyy-MM-dd',
    );

    // ---- UTC windows for querying DB ----
    const todayStartUtc = fromZonedTime(`${todayKey}T00:00:00.000`, tz);
    const todayEndUtc = fromZonedTime(`${todayKey}T23:59:59.999`, tz);

    const yesterdayStartUtc = fromZonedTime(`${yesterdayKey}T00:00:00.000`, tz);
    const yesterdayEndUtc = fromZonedTime(`${yesterdayKey}T23:59:59.999`, tz);

    const s =
      await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
    const workingDaysPerWeek = Number(s['default_working_days'] ?? 5);

    const employees = await this.employeesService.findAllEmployees(companyId);
    const allEmployees = employees.filter((emp: any) =>
      atWork(emp.employmentStatus),
    );

    const [todayRecs, yesterdayRecs, summaryList, yesterdayList] =
      await Promise.all([
        this.db
          .select()
          .from(attendanceRecords)
          .where(
            and(
              eq(attendanceRecords.companyId, companyId),
              gte(attendanceRecords.clockIn, todayStartUtc),
              lte(attendanceRecords.clockIn, todayEndUtc),
            ),
          )
          .execute(),
        this.db
          .select()
          .from(attendanceRecords)
          .where(
            and(
              eq(attendanceRecords.companyId, companyId),
              gte(attendanceRecords.clockIn, yesterdayStartUtc),
              lte(attendanceRecords.clockIn, yesterdayEndUtc),
            ),
          )
          .execute(),
        // Today and past days share one set of status rules.
        this.getDailySummaryList(companyId, todayKey),
        this.getDailySummaryList(companyId, yesterdayKey),
      ]);

    const countOf = (status: string) =>
      summaryList.filter((e) => e.status === status).length;
    const presentCount = countOf('present');
    const lateCount = countOf('late');
    const absentCount = countOf('absent');
    const expectedToday = presentCount + lateCount + absentCount;

    const attendanceRate =
      expectedToday > 0
        ? (((presentCount + lateCount) / expectedToday) * 100).toFixed(2) + '%'
        : '0%';

    const averageClockIn = (records: { clockIn: Date | null }[]) => {
      const times = records.flatMap((r) =>
        r.clockIn ? [new Date(r.clockIn).getTime()] : [],
      );
      return times.length
        ? new Date(times.reduce((a, b) => a + b, 0) / times.length)
        : null;
    };

    const averageCheckInTime = averageClockIn(todayRecs);
    const averageCheckInTimeYesterday = averageClockIn(yesterdayRecs);

    const yesterdayPresent = yesterdayRecs.length;
    const yesterdayLate = yesterdayList.filter(
      (e) => e.status === 'late',
    ).length;

    // Null means there was nothing to compare with, which is not "no change".
    const attendanceChangePercent =
      yesterdayPresent > 0
        ? Math.round(
            ((presentCount + lateCount - yesterdayPresent) / yesterdayPresent) *
              100,
          )
        : null;

    const lateChangePercent =
      yesterdayLate > 0
        ? Math.round(((lateCount - yesterdayLate) / yesterdayLate) * 100)
        : null;

    // ------- DASHBOARD METRICS BELOW (timezone-correct windows) -------

    // Last 7 days keys in company TZ (today inclusive)
    const last7DayKeys = eachDayOfInterval({
      start: subDays(new Date(), 6),
      end: new Date(),
    }).map((d) => formatInTimeZone(d, tz, 'yyyy-MM-dd'));

    // One query for last 7 days (UTC window)
    const last7StartUtc = fromZonedTime(`${last7DayKeys[0]}T00:00:00.000`, tz);
    const last7EndUtc = fromZonedTime(
      `${last7DayKeys[last7DayKeys.length - 1]}T23:59:59.999`,
      tz,
    );

    const last7Recs = await this.db
      .select({
        clockIn: attendanceRecords.clockIn,
      })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, last7StartUtc),
          lte(attendanceRecords.clockIn, last7EndUtc),
        ),
      )
      .execute();

    // group counts by local day key
    const byDayCount = new Map<string, number>();
    for (const r of last7Recs) {
      const k = formatInTimeZone(new Date(r.clockIn), tz, 'yyyy-MM-dd');
      byDayCount.set(k, (byDayCount.get(k) ?? 0) + 1);
    }

    const sevenDayTrend = last7DayKeys.map((k) =>
      Number(
        (
          ((byDayCount.get(k) ?? 0) / Math.max(allEmployees.length, 1)) *
          100
        ).toFixed(2),
      ),
    );

    // Week-to-date: from Monday in company TZ to today
    // Compute Monday key by getting today in TZ, then stepping back
    const todayLocalDate = new Date(
      fromZonedTime(`${todayKey}T12:00:00.000`, tz),
    ); // safe noon anchor
    const dayOfWeek = Number(formatInTimeZone(todayLocalDate, tz, 'i')); // 1=Mon..7=Sun
    const mondayLocal = new Date(
      todayLocalDate.getTime() - (dayOfWeek - 1) * 86400000,
    );
    const mondayKey = formatInTimeZone(mondayLocal, tz, 'yyyy-MM-dd');

    const wtdStartUtc = fromZonedTime(`${mondayKey}T00:00:00.000`, tz);
    const wtdEndUtc = todayEndUtc;

    const wtdRecs = await this.db
      .select({ clockIn: attendanceRecords.clockIn })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, wtdStartUtc),
          lte(attendanceRecords.clockIn, wtdEndUtc),
        ),
      )
      .execute();

    const thirtyDaysAgoKey = formatInTimeZone(
      subDays(new Date(), 29),
      tz,
      'yyyy-MM-dd',
    );
    const workingDayOptions = {
      holidays: await this.loadHolidayKeys(
        companyId,
        thirtyDaysAgoKey,
        todayKey,
      ),
      workingDaysPerWeek,
    };

    const wtdKeys = new Set(
      workingDayKeys(mondayKey, todayKey, workingDayOptions),
    );
    const wtdAttended = wtdRecs.filter((r) =>
      wtdKeys.has(formatInTimeZone(new Date(r.clockIn), tz, 'yyyy-MM-dd')),
    ).length;
    const wtdExpected = allEmployees.length * wtdKeys.size;

    const wtdAttendanceRate =
      (wtdExpected ? (wtdAttended / wtdExpected) * 100 : 0).toFixed(2) + '%';

    // Month-to-date overtime (clockIn window from month start to today end)
    const monthStartKey = formatInTimeZone(new Date(), tz, 'yyyy-MM-01');
    const monthStartUtc = fromZonedTime(`${monthStartKey}T00:00:00.000`, tz);

    const overtimeAgg = await this.db
      .select({
        total: sql`COALESCE(SUM(${attendanceRecords.overtimeMinutes}), 0)`,
      })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, monthStartUtc),
          lte(attendanceRecords.clockIn, todayEndUtc),
        ),
      )
      .execute();

    const totalOvertimeMinutes = Number(overtimeAgg[0]?.total || 0);
    const overtimeThisMonth = `${Math.floor(totalOvertimeMinutes / 60)} hrs`;

    // Top late arrivals MTD (prefer stored flag if you set it on clockOut)
    const topLateAgg = await this.db
      .select({
        employeeId: attendanceRecords.employeeId,
        count: sql`COUNT(*)`,
      })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, monthStartUtc),
          lte(attendanceRecords.clockIn, todayEndUtc),
          eq(attendanceRecords.isLateArrival, true),
        ),
      )
      .groupBy(attendanceRecords.employeeId)
      .orderBy(sql`COUNT(*) DESC`)
      .limit(5)
      .execute();

    const topLateArrivals = topLateAgg.map((entry: any) => {
      const emp = allEmployees.find((e: any) => e.id === entry.employeeId);
      return `${emp?.firstName ?? ''} ${emp?.lastName ?? ''} (${entry.count})`;
    });

    // Department attendance rate (today)
    const deptMap: Record<string, { pres: number; tot: number }> = {};
    summaryList.forEach((e: any) => {
      if (!['present', 'late', 'absent'].includes(e.status)) return;
      deptMap[e.department] ??= { pres: 0, tot: 0 };
      if (e.status !== 'absent') deptMap[e.department].pres++;
      deptMap[e.department].tot++;
    });

    const departmentRates = Object.entries(deptMap).map(([dept, data]) => ({
      department: dept,
      rate: ((data.pres / Math.max(data.tot, 1)) * 100).toFixed(2) + '%',
    }));

    // Rolling 30-day absenteeism: expected working days, less approved leave
    const thirtyDaysAgoUtc = fromZonedTime(
      `${thirtyDaysAgoKey}T00:00:00.000`,
      tz,
    );

    const recs30 = await this.db
      .select({
        employeeId: attendanceRecords.employeeId,
        clockIn: attendanceRecords.clockIn,
      })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, thirtyDaysAgoUtc),
          lte(attendanceRecords.clockIn, todayEndUtc),
        ),
      )
      .execute();

    const expectedDays30 = workingDayKeys(
      thirtyDaysAgoKey,
      todayKey,
      workingDayOptions,
    );
    const expectedSet30 = new Set(expectedDays30);
    const leaveDays = await this.loadApprovedLeaveDays(companyId);

    let expectedAttendance30 = 0;
    for (const emp of allEmployees) {
      const onLeave = leaveDays.get(emp.id);
      expectedAttendance30 += expectedDays30.filter(
        (key) => !onLeave?.has(key),
      ).length;
    }

    const activeIds = new Set(allEmployees.map((emp: any) => emp.id));
    const attended30 = new Set(
      recs30.flatMap((r) => {
        const key = formatInTimeZone(new Date(r.clockIn), tz, 'yyyy-MM-dd');
        return activeIds.has(r.employeeId) &&
          expectedSet30.has(key) &&
          !leaveDays.get(r.employeeId)?.has(key)
          ? [`${r.employeeId}|${key}`]
          : [];
      }),
    );

    const absences = Math.max(expectedAttendance30 - attended30.size, 0);
    const rolling30DayAbsenteeismRate =
      ((absences / Math.max(expectedAttendance30, 1)) * 100).toFixed(2) + '%';

    return {
      details: {
        date: todayKey,
        totalEmployees: allEmployees.length,
        present: presentCount,
        late: lateCount,
        absent: absentCount,
        attendanceRate,
        averageCheckInTime,
      },
      summaryList,
      metrics: {
        attendanceChangePercent,
        lateChangePercent,
        averageCheckInTimeChange: {
          today: averageCheckInTime,
          yesterday: averageCheckInTimeYesterday,
        },
      },
      dashboard: {
        sevenDayTrend,
        wtdAttendanceRate,
        overtimeThisMonth,
        topLateArrivals,
        departmentRates,
        rolling30DayAbsenteeismRate,
      },
    };
  }

  /**
   * Who isn't in today, for the dashboard home. Only people who'd otherwise
   * be at work: active or on probation, not on approved leave, and with no
   * clock-in today (the company's day).
   *
   * - no_shift: the rota has people on today and they aren't on it. Working
   *   days only; nobody is expected at weekends or on holidays anyway.
   * - absent: expected today (on the rota or, with no rota today, a working
   *   day) and their start time plus the late tolerance has passed.
   */
  async getNotInToday(companyId: string, now = new Date()) {
    const tz = await this.companyTz(companyId);
    const tzByEmployee =
      await this.attendanceSettingsService.getEmployeeTimeZones(companyId);
    const dayKey = formatInTimeZone(now, tz, 'yyyy-MM-dd');
    const startOfDayUtc = fromZonedTime(`${dayKey}T00:00:00.000`, tz);
    const endOfDayUtc = fromZonedTime(`${dayKey}T23:59:59.999`, tz);

    const s =
      await this.attendanceSettingsService.getAllAttendanceSettings(companyId);

    const [people, attendance, holidayKeys, leaveDays, rota] =
      await Promise.all([
        this.employeesService.findAllEmployees(companyId),
        this.db
          .select({ employeeId: attendanceRecords.employeeId })
          .from(attendanceRecords)
          .where(
            and(
              eq(attendanceRecords.companyId, companyId),
              gte(attendanceRecords.clockIn, startOfDayUtc),
              lte(attendanceRecords.clockIn, endOfDayUtc),
            ),
          )
          .execute(),
        this.loadHolidayKeys(companyId, dayKey, dayKey),
        this.loadApprovedLeaveDays(companyId),
        this.loadRosteredByDay(companyId, dayKey, dayKey),
      ]);

    const workingDay =
      !isWeekendKey(dayKey, Number(s['default_working_days'] ?? 5)) &&
      !holidayKeys.has(dayKey);
    const rostered = rota.get(dayKey);
    const clockedIn = new Set(attendance.map((r) => r.employeeId));

    // A text column: only a yyyy-MM-dd start date can rule someone out.
    const notStartedYet = (start: string | null) => {
      const key = String(start ?? '').slice(0, 10);
      return /^\d{4}-\d{2}-\d{2}$/.test(key) && key > dayKey;
    };
    const notIn = people.filter(
      (emp) =>
        atWork(emp.employmentStatus) &&
        !notStartedYet(emp.employmentStartDate) &&
        !clockedIn.has(emp.id) &&
        !leaveDays.get(emp.id)?.has(dayKey),
    );

    const shiftsByDay =
      (s['use_shifts'] ?? false)
        ? await this.employeeShiftsService.getActiveShiftsForRange(
            companyId,
            notIn.map((emp) => emp.id),
            dayKey,
            dayKey,
          )
        : undefined;

    const rows: {
      employeeId: string;
      name: string;
      department: string | null;
      avatarUrl: string | null;
      reason: 'absent' | 'no_shift';
      /** For absent: when they were due in, "HH:mm" in their time zone. */
      dueAt: string | null;
    }[] = [];

    for (const emp of notIn) {
      const person = {
        employeeId: emp.id,
        name: `${emp.firstName} ${emp.lastName}`.trim(),
        department: emp.department ?? null,
        avatarUrl: emp.avatarUrl ?? null,
      };
      const expected = rostered ? rostered.has(emp.id) : workingDay;

      if (!expected) {
        if (rostered && workingDay) {
          rows.push({ ...person, reason: 'no_shift', dueAt: null });
        }
        continue;
      }

      const { startTime, tolerance } = await this.startFor(
        emp.id,
        companyId,
        dayKey,
        s,
        shiftsByDay,
      );
      const start = zonedTimeOn(
        dayKey,
        startTime,
        tzByEmployee.get(emp.id) ?? tz,
      );
      if (now.getTime() > start.getTime() + tolerance * 60000) {
        rows.push({
          ...person,
          reason: 'absent',
          dueAt: startTime.slice(0, 5),
        });
      }
    }

    // Absent first, then no shift; each by name.
    rows.sort(
      (a, b) =>
        (a.reason === 'absent' ? 0 : 1) - (b.reason === 'absent' ? 0 : 1) ||
        a.name.localeCompare(b.name),
    );
    return { date: dayKey, rows };
  }

  async getDailySummaryList(companyId: string, date: string) {
    const tz = await this.companyTz(companyId);
    // Lateness and clock times use each person's own location timezone.
    const tzByEmployee =
      await this.attendanceSettingsService.getEmployeeTimeZones(companyId);

    const dayKey = date.includes('T')
      ? formatInTimeZone(new Date(date), tz, 'yyyy-MM-dd')
      : date;

    const startOfDayUtc = fromZonedTime(`${dayKey}T00:00:00.000`, tz);
    const endOfDayUtc = fromZonedTime(`${dayKey}T23:59:59.999`, tz);

    const s =
      await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
    const isWeekend = isWeekendKey(
      dayKey,
      Number(s['default_working_days'] ?? 5),
    );

    const [employees, departments, attendance, holidayKeys, leaveDays, rota] =
      await Promise.all([
        this.employeesService.findAllEmployees(companyId),
        this.departmentsService.findAll(companyId),
        this.db
          .select()
          .from(attendanceRecords)
          .where(
            and(
              eq(attendanceRecords.companyId, companyId),
              gte(attendanceRecords.clockIn, startOfDayUtc),
              lte(attendanceRecords.clockIn, endOfDayUtc),
            ),
          )
          .execute(),
        this.loadHolidayKeys(companyId, dayKey, dayKey),
        this.loadApprovedLeaveDays(companyId),
        this.loadRosteredByDay(companyId, dayKey, dayKey),
      ]);

    // When the rota has anyone on this day, only they are expected. Anyone
    // else who clocked in still shows. With no rota that day, everyone does.
    const rostered = rota.get(dayKey);
    const clockedIn = new Set(attendance.map((r) => r.employeeId));
    const allEmployees = employees.filter(
      (emp) =>
        atWork(emp.employmentStatus) &&
        (!rostered || rostered.has(emp.id) || clockedIn.has(emp.id)),
    );

    // Everyone's shift for the day in one query, not one per person.
    const shiftsByDay =
      (s['use_shifts'] ?? false)
        ? await this.employeeShiftsService.getActiveShiftsForRange(
            companyId,
            allEmployees.map((emp) => emp.id),
            dayKey,
            dayKey,
          )
        : undefined;

    return Promise.all(
      allEmployees.map(async (emp) => {
        const rec = attendance.find((r) => r.employeeId === emp.id);
        const dept = departments.find((d) => d.id === emp.departmentId);

        const ci = rec?.clockIn ? new Date(rec.clockIn) : null;
        const co = rec?.clockOut ? new Date(rec.clockOut) : null;

        let status: DailyStatus = 'absent';
        if (ci) {
          const boundary = await this.lateBoundaryFor(
            emp.id,
            companyId,
            dayKey,
            tzByEmployee.get(emp.id) ?? tz,
            s,
            shiftsByDay,
          );
          status = ci.getTime() > boundary ? 'late' : 'present';
        } else if (rostered?.has(emp.id)) {
          // Their shift says they're in, weekend or holiday.
          status = leaveDays.get(emp.id)?.has(dayKey) ? 'on_leave' : 'absent';
        } else if (isWeekend) {
          status = 'weekend';
        } else if (holidayKeys.has(dayKey)) {
          status = 'holiday';
        } else if (leaveDays.get(emp.id)?.has(dayKey)) {
          status = 'on_leave';
        }

        return {
          employeeId: emp.id,
          employeeNumber: emp.employeeNumber,
          name: `${emp.firstName} ${emp.lastName}`,
          department: dept?.name ?? 'Unknown',
          checkInTime: ci
            ? formatInTimeZone(ci, tzByEmployee.get(emp.id) ?? tz, 'HH:mm:ss')
            : null,
          checkOutTime: co
            ? formatInTimeZone(co, tzByEmployee.get(emp.id) ?? tz, 'HH:mm:ss')
            : null,
          status,
          totalWorkedMinutes:
            ci && co ? Math.floor((co.getTime() - ci.getTime()) / 60000) : null,
          isHalfDay: Boolean(rec?.isHalfDay),
        };
      }),
    );
  }

  /**
   * Returns per-employee attendance counts (present/late/absent/onLeave/holidays/penalties)
   * for the given month, using company settings and shift overrides.
   */
  async getMonthlyAttendanceSummary(
    companyId: string,
    yearMonth: string, // "YYYY-MM"
  ) {
    // 1) The month in the company's timezone, stopping at today
    const tz = await this.companyTz(companyId);
    // Lateness and clock times use each person's own location timezone.
    const tzByEmployee =
      await this.attendanceSettingsService.getEmployeeTimeZones(companyId);
    const [year, month] = yearMonth.split('-').map(Number);
    const firstKey = `${yearMonth}-01`;
    const lastKey = `${yearMonth}-${String(new Date(year, month, 0).getDate()).padStart(2, '0')}`;
    const todayKey = formatInTimeZone(new Date(), tz, 'yyyy-MM-dd');
    const startOfMonthDay = fromZonedTime(`${firstKey}T00:00:00.000`, tz);
    const endOfMonthDay = fromZonedTime(`${lastKey}T23:59:59.999`, tz);

    // 2) Load all attendance settings in one go
    const s =
      await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
    const useShifts = s['use_shifts'] ?? false;
    const defaultStartTimeStr = s['default_start_time'] ?? '09:00';
    const defaultWorkingDays = Number(s['default_working_days'] ?? 5);
    const lateToleranceMins = Number(s['late_tolerance_minutes'] ?? 10);
    const allowOvertime = Boolean(s['allow_overtime']);
    const overtimeRate = Number(s['overtime_rate'] ?? 1.0);

    // 3) This company's holidays and public ones
    const holidaySet = await this.loadHolidayKeys(companyId, firstKey, lastKey);

    // 4) Approved leave only
    const leaveMap = await this.loadApprovedLeaveDays(companyId);

    // 5) Load attendance by clockIn timestamp instead of a date column
    const recs = await this.db
      .select()
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, startOfMonthDay),
          lte(attendanceRecords.clockIn, endOfMonthDay),
        ),
      )
      .execute();

    // build map keyed by “YYYY-MM-DD” derived from clockIn
    const attendanceMap = new Map<
      string,
      Map<string, typeof attendanceRecords.$inferSelect>
    >();

    for (const rec of recs) {
      const dayKey = formatInTimeZone(
        rec.clockIn,
        tzByEmployee.get(rec.employeeId) ?? tz,
        'yyyy-MM-dd',
      );
      if (!attendanceMap.has(rec.employeeId)) {
        attendanceMap.set(rec.employeeId, new Map());
      }
      attendanceMap.get(rec.employeeId)!.set(dayKey, rec);
    }

    // 6) Load all employees, and who the rota has on each day
    const [emps, rota] = await Promise.all([
      this.employeesService.findAllEmployees(companyId),
      this.loadRosteredByDay(companyId, firstKey, lastKey),
    ]);

    // 7) Every date so far: days still to come can't be absences
    const allDates = dayKeysBetween(
      firstKey,
      lastKey < todayKey ? lastKey : todayKey,
    );

    // Everyone's shifts for the month in one query. This used to be one
    // lookup per person per day worked, one after another.
    const shiftsByDay = useShifts
      ? await this.employeeShiftsService.getActiveShiftsForRange(
          companyId,
          emps.map((emp) => emp.id),
          allDates[0] ?? firstKey,
          allDates[allDates.length - 1] ?? firstKey,
        )
      : new Map();

    const results: {
      employeeUuid: string;
      employeeId: string;
      name: string;
      present: number;
      late: number;
      absent: number;
      onLeave: number;
      holidays: number;
      penalties: number;
      halfDays: number;
    }[] = [];

    for (const emp of emps) {
      let present = 0;
      let late = 0;
      let absent = 0;
      let onLeave = 0;
      let holidaysCount = 0;
      let penalties = 0;
      let halfDays = 0;

      for (const dateKey of allDates) {
        const rostered = rota.get(dateKey);
        const isRostered = rostered?.has(emp.id) ?? false;
        const worked = Boolean(
          attendanceMap.get(emp.id)?.get(dateKey)?.clockIn,
        );

        // The rota has others on but not them, and they didn't come in.
        if (rostered && !isRostered && !worked) continue;

        // A rostered shift counts even on a weekend or holiday.
        if (!isRostered) {
          if (isWeekendKey(dateKey, defaultWorkingDays)) continue;
          if (holidaySet.has(dateKey)) {
            holidaysCount++;
            continue;
          }
        }

        // on leave?
        if (leaveMap.get(emp.id)?.has(dateKey)) {
          onLeave++;
          continue;
        }

        // get attendance record
        const empMap = attendanceMap.get(emp.id) ?? new Map();
        const rec = empMap.get(dateKey); // dateKey = "2025-04-29"
        if (!rec || !rec.clockIn) {
          absent++;
          continue;
        }

        // determine start-tolerance based on shift or default
        let { startTime, tolerance } = {
          startTime: defaultStartTimeStr,
          tolerance: lateToleranceMins,
        };

        if (useShifts) {
          const shift = shiftsByDay.get(shiftKey(emp.id, dateKey)) ?? null;
          if (shift) {
            startTime = shift.startTime;
            tolerance = shift.lateToleranceMinutes ?? lateToleranceMins;
          }
        }

        const shiftStart = zonedTimeOn(
          dateKey,
          startTime,
          tzByEmployee.get(emp.id) ?? tz,
        );
        const checkIn = new Date(rec.clockIn);
        const diffMins = (checkIn.getTime() - shiftStart.getTime()) / 60000;

        // Half days still count as days worked; this says how many were short.
        if (rec.isHalfDay) halfDays++;

        if (diffMins <= tolerance) {
          present++;
        } else {
          late++;
          if (allowOvertime && diffMins > tolerance) {
            penalties += Math.round((diffMins - tolerance) * overtimeRate);
          }
        }
      }

      results.push({
        employeeUuid: emp.id,
        employeeId: emp.employeeNumber,
        name: `${emp.firstName} ${emp.lastName}`,
        present,
        late,
        absent,
        onLeave,
        holidays: holidaysCount,
        penalties,
        halfDays,
      });
    }

    return results;
  }

  /**
   * Attendance totals for the last 6 months.
   *
   * Present/late are counted by Postgres in a single grouped query; absences
   * are derived from expected working days rather than walking every
   * employee/day pair in JS. The previous implementation looped
   * employees x days x months and issued queries inside those loops, which
   * meant tens of thousands of round trips per dashboard load.
   */
  async getLast6MonthsAttendanceSummary(companyId: string) {
    const tz = await this.companyTz(companyId);
    // Lateness and clock times use each person's own location timezone.
    const tzByEmployee =
      await this.attendanceSettingsService.getEmployeeTimeZones(companyId);
    const now = new Date();
    const rangeStart = startOfMonth(
      new Date(now.getFullYear(), now.getMonth() - 5, 1),
    );
    const rangeEnd = endOfMonth(now);

    const s =
      await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
    const useShifts = s['use_shifts'] ?? false;
    const defaultStartTimeStr = s['default_start_time'] ?? '09:00';
    const defaultWorkingDays = Number(s['default_working_days'] ?? 5);
    const lateToleranceMins = Number(s['late_tolerance_minutes'] ?? 10);

    const [allEmployees, leaves, holidayRows, attendanceRows, shiftRows] =
      await Promise.all([
        this.employeesService.findAllEmployees(companyId),
        this.leaveRequestService.findAll(companyId),

        // Company holidays plus global public holidays, for the whole range.
        this.db
          .select({ date: holidays.date })
          .from(holidays)
          .where(
            and(
              or(eq(holidays.companyId, companyId), isNull(holidays.companyId)),
              gte(holidays.date, format(rangeStart, 'yyyy-MM-dd')),
              lte(holidays.date, format(rangeEnd, 'yyyy-MM-dd')),
            ),
          )
          .execute(),

        // One grouped pass: per employee/day, the earliest clock-in.
        this.db
          .select({
            employeeId: attendanceRecords.employeeId,
            day: sql<string>`TO_CHAR(${attendanceRecords.clockIn}, 'YYYY-MM-DD')`.as(
              'day',
            ),
            firstClockIn: sql<string>`MIN(${attendanceRecords.clockIn})`.as(
              'first_clock_in',
            ),
          })
          .from(attendanceRecords)
          .where(
            and(
              eq(attendanceRecords.companyId, companyId),
              gte(attendanceRecords.clockIn, rangeStart),
              lte(attendanceRecords.clockIn, rangeEnd),
            ),
          )
          .groupBy(
            attendanceRecords.employeeId,
            sql`TO_CHAR(${attendanceRecords.clockIn}, 'YYYY-MM-DD')`,
          )
          .execute(),

        // Shift assignments for the range, loaded once instead of per day.
        useShifts
          ? this.db
              .select({
                employeeId: employeeShifts.employeeId,
                shiftDate: employeeShifts.shiftDate,
                startTime: shifts.startTime,
                lateToleranceMinutes: shifts.lateToleranceMinutes,
              })
              .from(employeeShifts)
              .innerJoin(shifts, eq(shifts.id, employeeShifts.shiftId))
              .where(
                and(
                  eq(employeeShifts.companyId, companyId),
                  eq(employeeShifts.isDeleted, false),
                  gte(
                    employeeShifts.shiftDate,
                    format(rangeStart, 'yyyy-MM-dd'),
                  ),
                  lte(employeeShifts.shiftDate, format(rangeEnd, 'yyyy-MM-dd')),
                ),
              )
              .execute()
          : Promise.resolve(
              [] as {
                employeeId: string;
                shiftDate: string;
                startTime: string;
                lateToleranceMinutes: number | null;
              }[],
            ),
      ]);

    const holidaySet = new Set(holidayRows.map((h) => h.date));

    // employeeId -> set of days on approved leave
    const leaveMap = new Map<string, Set<string>>();
    for (const lr of leaves) {
      if (String(lr.status).toLowerCase() !== 'approved') continue;
      const from = new Date(lr.startDate);
      const to = new Date(lr.endDate);
      for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
        const key = format(d, 'yyyy-MM-dd');
        if (!leaveMap.has(lr.employeeId))
          leaveMap.set(lr.employeeId, new Set());
        leaveMap.get(lr.employeeId)!.add(key);
      }
    }

    // `${employeeId}|${day}` -> shift override
    const shiftMap = new Map<
      string,
      { startTime: string; lateToleranceMinutes: number | null }
    >();
    for (const row of shiftRows) {
      shiftMap.set(`${row.employeeId}|${row.shiftDate}`, {
        startTime: row.startTime,
        lateToleranceMinutes: row.lateToleranceMinutes,
      });
    }

    const isWorkingDay = (dayKey: string) => {
      if (holidaySet.has(dayKey)) return false;
      if (defaultWorkingDays < 7) {
        const dayName = format(parseISO(dayKey), 'EEE');
        if (dayName === 'Sat' || dayName === 'Sun') return false;
      }
      return true;
    };

    // month key -> tallies
    const byMonth = new Map<string, { present: number; late: number }>();
    // month key -> days actually attended, to subtract from expected
    const attendedByMonth = new Map<string, number>();

    for (const row of attendanceRows) {
      const dayKey = row.day;
      if (!isWorkingDay(dayKey)) continue;
      if (leaveMap.get(row.employeeId)?.has(dayKey)) continue;

      const monthKey = dayKey.slice(0, 7); // YYYY-MM
      const bucket = byMonth.get(monthKey) ?? { present: 0, late: 0 };

      const override = useShifts
        ? shiftMap.get(`${row.employeeId}|${dayKey}`)
        : undefined;
      const startTime = override?.startTime ?? defaultStartTimeStr;
      const tolerance = override?.lateToleranceMinutes ?? lateToleranceMins;

      const shiftStart = zonedTimeOn(
        dayKey,
        startTime,
        tzByEmployee.get(row.employeeId) ?? tz,
      );
      const diffMins =
        (new Date(row.firstClockIn).getTime() - shiftStart.getTime()) / 60000;

      if (diffMins <= tolerance) bucket.present++;
      else bucket.late++;

      byMonth.set(monthKey, bucket);
      attendedByMonth.set(monthKey, (attendedByMonth.get(monthKey) ?? 0) + 1);
    }

    // Absences = expected employee-days (working days, minus per-employee
    // leave) - days actually attended.
    const summaries: {
      month: string;
      present: number;
      absent: number;
      late: number;
    }[] = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = startOfMonth(date);
      const end = endOfMonth(date);
      const monthKey = format(start, 'yyyy-MM');

      const workingDays = eachDayOfInterval({ start, end })
        .map((d) => format(d, 'yyyy-MM-dd'))
        .filter(isWorkingDay);

      let expected = 0;
      for (const emp of allEmployees) {
        const empLeave = leaveMap.get(emp.id);
        for (const dayKey of workingDays) {
          if (empLeave?.has(dayKey)) continue;
          expected++;
        }
      }

      const tallies = byMonth.get(monthKey) ?? { present: 0, late: 0 };
      const attended = attendedByMonth.get(monthKey) ?? 0;

      summaries.push({
        month: format(start, 'MMMM'),
        present: tallies.present,
        late: tallies.late,
        absent: Math.max(0, expected - attended),
      });
    }

    return summaries;
  }

  async getLateArrivalsReport(companyId: string, yearMonth: string) {
    const [year, month] = yearMonth.split('-').map(Number);
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0); // Last day of month

    const lateArrivals = await this.db
      .select({
        employeeId: attendanceRecords.employeeId,
        employeeNumber: employees.employeeNumber,
        name: sql`${employees.firstName} || ' ' || ${employees.lastName}`,
        clockIn: attendanceRecords.clockIn,
      })
      .from(attendanceRecords)
      .innerJoin(employees, eq(attendanceRecords.employeeId, employees.id))
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, start),
          lte(attendanceRecords.clockIn, end),
          eq(attendanceRecords.isLateArrival, true),
        ),
      )
      .execute();

    return lateArrivals;
  }

  // OVERTIME REPORT

  async getOvertimeReport(companyId: string, yearMonth: string) {
    const [year, month] = yearMonth.split('-').map(Number);
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0);

    const overtimeRecords = await this.db
      .select({
        employeeId: attendanceRecords.employeeId,
        clockIn: attendanceRecords.clockIn,
        overtimeMinutes: attendanceRecords.overtimeMinutes,
      })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, start),
          lte(attendanceRecords.clockIn, end),
          gte(attendanceRecords.overtimeMinutes, 1), // only those who have overtime
        ),
      )
      .execute();

    return overtimeRecords;
  }

  //Absenteeism Report
  async getAbsenteeismReport(
    companyId: string,
    startDate: string,
    endDate: string,
  ) {
    const startOfMonthDay = new Date(startDate);
    startOfMonthDay.setHours(0, 0, 0, 0);
    const endOfMonthDay = new Date(endDate);
    endOfMonthDay.setHours(23, 59, 59, 999);
    const allEmployees =
      await this.employeesService.findAllEmployees(companyId);

    const attendanceRecordsList = await this.db
      .select({
        employeeId: attendanceRecords.employeeId,
        clockIn: attendanceRecords.clockIn,
      })
      .from(attendanceRecords)
      .where(
        and(
          eq(attendanceRecords.companyId, companyId),
          gte(attendanceRecords.clockIn, startOfMonthDay),
          lte(attendanceRecords.clockIn, endOfMonthDay),
        ),
      )
      .execute();

    const attendanceSet = new Set(
      attendanceRecordsList.map(
        (rec) => `${rec.employeeId}-${rec.clockIn.toISOString().split('T')[0]}`,
      ),
    );

    const days = eachDayOfInterval({
      start: parseISO(startDate),
      end: parseISO(endDate),
    }).map((d) => format(d, 'yyyy-MM-dd'));

    const absenteeismReport: {
      employeeId: string;
      name: string;
      date: string;
    }[] = [];

    for (const emp of allEmployees) {
      for (const day of days) {
        const key = `${emp.id}-${day}`;
        if (!attendanceSet.has(key)) {
          absenteeismReport.push({
            employeeId: emp.id,
            name: `${emp.firstName} ${emp.lastName}`,
            date: day,
          });
        }
      }
    }

    return absenteeismReport;
  }

  //Departmental Attendance Report

  async getDepartmentAttendanceSummary(companyId: string, yearMonth: string) {
    const tz = await this.companyTz(companyId);
    // Lateness and clock times use each person's own location timezone.
    const tzByEmployee =
      await this.attendanceSettingsService.getEmployeeTimeZones(companyId);
    const [year, month] = yearMonth.split('-').map(Number);
    const firstKey = `${yearMonth}-01`;
    const lastKey = `${yearMonth}-${String(new Date(year, month, 0).getDate()).padStart(2, '0')}`;
    const todayKey = formatInTimeZone(new Date(), tz, 'yyyy-MM-dd');

    const s =
      await this.attendanceSettingsService.getAllAttendanceSettings(companyId);

    const [employees, departments, holidayKeys, leaveDays, recs] =
      await Promise.all([
        this.employeesService.findAllEmployees(companyId),
        this.departmentsService.findAll(companyId),
        this.loadHolidayKeys(companyId, firstKey, lastKey),
        this.loadApprovedLeaveDays(companyId),
        this.db
          .select({
            employeeId: attendanceRecords.employeeId,
            clockIn: attendanceRecords.clockIn,
          })
          .from(attendanceRecords)
          .where(
            and(
              eq(attendanceRecords.companyId, companyId),
              gte(
                attendanceRecords.clockIn,
                fromZonedTime(`${firstKey}T00:00:00.000`, tz),
              ),
              lte(
                attendanceRecords.clockIn,
                fromZonedTime(`${lastKey}T23:59:59.999`, tz),
              ),
            ),
          )
          .execute(),
      ]);

    // Working days so far; days still to come can't be absences.
    const expectedDays = workingDayKeys(
      firstKey,
      lastKey < todayKey ? lastKey : todayKey,
      {
        holidays: holidayKeys,
        workingDaysPerWeek: Number(s['default_working_days'] ?? 5),
      },
    );

    const attendedByEmployee = new Map<string, Set<string>>();
    for (const rec of recs) {
      const key = formatInTimeZone(
        new Date(rec.clockIn),
        tzByEmployee.get(rec.employeeId) ?? tz,
        'yyyy-MM-dd',
      );
      const days = attendedByEmployee.get(rec.employeeId) ?? new Set<string>();
      days.add(key);
      attendedByEmployee.set(rec.employeeId, days);
    }

    const departmentMap: Record<
      string,
      { present: number; absent: number; total: number }
    > = {};

    for (const emp of employees) {
      if (!atWork(emp.employmentStatus)) continue;

      const deptName =
        departments.find((d) => d.id === emp.departmentId)?.name ?? 'Unknown';
      departmentMap[deptName] ??= { present: 0, absent: 0, total: 0 };

      const attended = attendedByEmployee.get(emp.id);
      const onLeave = leaveDays.get(emp.id);
      const expected = expectedDays.filter((key) => !onLeave?.has(key));
      const present = expected.filter((key) => attended?.has(key)).length;

      departmentMap[deptName].present += present;
      departmentMap[deptName].absent += expected.length - present;
      departmentMap[deptName].total += expected.length;
    }

    return departmentMap;
  }

  async getCombinedAttendanceReports(
    companyId: string,
    yearMonth?: string,
    startDate?: string,
    endDate?: string,
  ) {
    const today = new Date().toISOString().split('T')[0];
    const ym = yearMonth ?? today.slice(0, 7);
    const defaultStart = new Date(Date.now() - 7 * 86400000)
      .toISOString()
      .split('T')[0];
    const start = startDate ?? defaultStart;
    const end = endDate ?? today;

    const [
      dailySummary,
      monthlySummary,
      lateArrivals,
      overtime,
      absenteeism,
      departmentSummary,
    ] = await Promise.all([
      this.getDailyAttendanceSummary(companyId),
      this.getMonthlyAttendanceSummary(companyId, ym),
      this.getLateArrivalsReport(companyId, ym),
      this.getOvertimeReport(companyId, ym),
      this.getAbsenteeismReport(companyId, start, end),
      this.getDepartmentAttendanceSummary(companyId, ym),
    ]);

    return {
      dailySummary,
      monthlySummary,
      lateArrivals,
      overtime,
      absenteeism,
      departmentSummary,
    };
  }

  async getShiftDashboardSummaryByMonth(
    companyId: string,
    yearMonth: string,
    filters?: { locationId?: string; departmentId?: string },
  ) {
    const from = `${yearMonth}-01`;
    const to = new Date(
      new Date(from).getFullYear(),
      new Date(from).getMonth() + 1,
      0,
    )
      .toISOString()
      .split('T')[0];

    // Build shared WHERE conditions
    const conditions = [
      eq(employeeShifts.companyId, companyId),
      eq(employeeShifts.isDeleted, false),
      gte(employeeShifts.shiftDate, from),
      lte(employeeShifts.shiftDate, to),
    ];

    if (filters?.locationId) {
      conditions.push(eq(shifts.locationId, filters.locationId));
    }

    if (filters?.departmentId) {
      conditions.push(eq(employees.departmentId, filters.departmentId));
    }

    // Fetch summary
    const [summary, breakdown] = await Promise.all([
      this.db
        .select({
          yearMonth:
            sql<string>`TO_CHAR(${employeeShifts.shiftDate}, 'YYYY-MM')`.as(
              'yearMonth',
            ),
          totalShifts: sql<number>`COUNT(*)`.as('totalShifts'),
          uniqueEmployees:
            sql<number>`COUNT(DISTINCT ${employeeShifts.employeeId})`.as(
              'uniqueEmployees',
            ),
          uniqueShiftTypes:
            sql<number>`COUNT(DISTINCT ${employeeShifts.shiftId})`.as(
              'uniqueShiftTypes',
            ),
        })
        .from(employeeShifts)
        .leftJoin(employees, eq(employees.id, employeeShifts.employeeId))
        .leftJoin(shifts, eq(shifts.id, employeeShifts.shiftId))
        .where(and(...conditions))
        .groupBy(sql`TO_CHAR(${employeeShifts.shiftDate}, 'YYYY-MM')`)
        .execute(),

      this.db
        .select({
          employeeId: employeeShifts.employeeId,
          employeeName: sql<string>`CONCAT(${employees.firstName}, ' ', ${employees.lastName})`,
          shiftName: shifts.name,
          locationName: companyLocations.name,
          startTime: shifts.startTime,
          endTime: shifts.endTime,
          daysScheduled: sql<number>`COUNT(*)`,
          daysPresent: sql<number>`COUNT(${attendanceRecords.id})`,
        })
        .from(employeeShifts)
        .leftJoin(employees, eq(employees.id, employeeShifts.employeeId))
        .leftJoin(shifts, eq(shifts.id, employeeShifts.shiftId))
        .leftJoin(
          attendanceRecords,
          and(
            eq(attendanceRecords.employeeId, employeeShifts.employeeId),
            eq(
              sql`${attendanceRecords.clockIn}::date`,
              employeeShifts.shiftDate,
            ),
            eq(attendanceRecords.companyId, companyId),
          ),
        )
        .leftJoin(companyLocations, eq(companyLocations.id, shifts.locationId))
        .where(and(...conditions))
        .groupBy(
          employeeShifts.employeeId,
          employees.firstName,
          employees.lastName,
          shifts.name,
          shifts.startTime,
          shifts.endTime,
          companyLocations.name,
        )
        .execute(),
    ]);

    // daysExpected should be based on assigned shifts, not global workdays
    const detailedBreakdown = breakdown.map((row) => ({
      ...row,
      yearMonth,
      daysExpected: Number(row.daysScheduled ?? 0),
    }));

    return {
      yearMonth,
      filters,
      monthlySummary: summary[0] || {
        yearMonth,
        totalShifts: 0,
        uniqueEmployees: 0,
        uniqueShiftTypes: 0,
      },
      detailedBreakdown,
    };
  }

  async getShiftDetailedDailyReport(
    companyId: string,
    yearMonth: string,
    filters?: { locationId?: string; departmentId?: string },
  ) {
    const tz = await this.companyTz(companyId);
    // Lateness and clock times use each person's own location timezone.
    const tzByEmployee =
      await this.attendanceSettingsService.getEmployeeTimeZones(companyId);
    const from = `${yearMonth}-01`;
    const to = new Date(
      new Date(from).getFullYear(),
      new Date(from).getMonth() + 1,
      0,
    )
      .toISOString()
      .split('T')[0];

    const conditions = [
      eq(employeeShifts.companyId, companyId),
      eq(employeeShifts.isDeleted, false),
      gte(employeeShifts.shiftDate, from),
      lte(employeeShifts.shiftDate, to),
    ];

    if (filters?.locationId) {
      conditions.push(eq(shifts.locationId, filters.locationId));
    }
    if (filters?.departmentId) {
      conditions.push(eq(employees.departmentId, filters.departmentId));
    }

    const rows = await this.db
      .select({
        employeeId: employees.id,
        employeeNumber: employees.employeeNumber,
        employeeName: sql<string>`CONCAT(${employees.firstName}, ' ', ${employees.lastName})`,
        date: employeeShifts.shiftDate,
        shiftName: shifts.name,
        locationName: companyLocations.name,
        expectedStart: shifts.startTime,
        expectedEnd: shifts.endTime,
        clockIn: attendanceRecords.clockIn,
        clockOut: attendanceRecords.clockOut,
        isLateArrival: attendanceRecords.isLateArrival,
        workDurationMinutes: attendanceRecords.workDurationMinutes,
        latenessMinutes: sql<number>`
          CASE
            WHEN ${attendanceRecords.clockIn} IS NOT NULL
             AND COALESCE(${attendanceRecords.isLateArrival}, false) = true
            THEN GREATEST(0, ROUND(
              EXTRACT(EPOCH FROM (
                ${attendanceRecords.clockIn}
                - (${employeeShifts.shiftDate}::date + ${shifts.startTime}::time)
              )) / 60
            ))
            ELSE 0
          END
        `.as('latenessMinutes'),
      })
      .from(employeeShifts)
      .leftJoin(employees, eq(employees.id, employeeShifts.employeeId))
      .leftJoin(shifts, eq(shifts.id, employeeShifts.shiftId))
      .leftJoin(
        attendanceRecords,
        and(
          eq(attendanceRecords.employeeId, employeeShifts.employeeId),
          eq(attendanceRecords.companyId, companyId),
          eq(sql`${attendanceRecords.clockIn}::date`, employeeShifts.shiftDate),
        ),
      )
      .leftJoin(companyLocations, eq(companyLocations.id, shifts.locationId))
      .where(and(...conditions))
      .orderBy(
        employees.lastName,
        employees.firstName,
        employeeShifts.shiftDate,
      )
      .execute();

    return rows.map((row) => ({
      employeeNumber: row.employeeNumber,
      employeeName: row.employeeName,
      date: row.date,
      shiftName: row.shiftName ?? '',
      locationName: row.locationName ?? '',
      expectedStart: row.expectedStart ?? '',
      expectedEnd: row.expectedEnd ?? '',
      clockIn: row.clockIn
        ? formatInTimeZone(
            new Date(row.clockIn),
            tzByEmployee.get(row.employeeId) ?? tz,
            'HH:mm:ss',
          )
        : null,
      clockOut: row.clockOut
        ? formatInTimeZone(
            new Date(row.clockOut),
            tzByEmployee.get(row.employeeId) ?? tz,
            'HH:mm:ss',
          )
        : null,
      status:
        row.clockIn == null ? 'Absent' : row.isLateArrival ? 'Late' : 'Present',
      latenessMinutes: Number(row.latenessMinutes ?? 0),
      hoursWorked:
        row.workDurationMinutes != null
          ? `${Math.floor(row.workDurationMinutes / 60)}h ${row.workDurationMinutes % 60}m`
          : null,
    }));
  }

  async getShiftDashboardSummaryByMonthForDL(
    companyId: string,
    yearMonth: string,
    filters?: { locationId?: string; departmentId?: string },
  ) {
    const from = `${yearMonth}-01`;
    const to = new Date(
      new Date(from).getFullYear(),
      new Date(from).getMonth() + 1,
      0,
    )
      .toISOString()
      .split('T')[0];

    const conditions = [
      eq(employeeShifts.companyId, companyId),
      eq(employeeShifts.isDeleted, false),
      gte(employeeShifts.shiftDate, from),
      lte(employeeShifts.shiftDate, to),
    ];

    if (filters?.locationId) {
      conditions.push(eq(shifts.locationId, filters.locationId));
    }

    if (filters?.departmentId) {
      conditions.push(eq(employees.departmentId, filters.departmentId));
    }

    const [summary, breakdown] = await Promise.all([
      this.db
        .select({
          yearMonth:
            sql<string>`TO_CHAR(${employeeShifts.shiftDate}::date, 'YYYY-MM')`.as(
              'yearMonth',
            ),
          totalAssignedShiftDays: sql<number>`COUNT(${employeeShifts.id})`.as(
            'totalAssignedShiftDays',
          ),
          uniqueEmployees:
            sql<number>`COUNT(DISTINCT ${employeeShifts.employeeId})`.as(
              'uniqueEmployees',
            ),
          uniqueShiftTypes:
            sql<number>`COUNT(DISTINCT ${employeeShifts.shiftId})`.as(
              'uniqueShiftTypes',
            ),
          expectedWorkDays: sql<number>`COUNT(${employeeShifts.id})`.as(
            'expectedWorkDays',
          ),
          presentDays: sql<number>`
          COUNT(CASE
            WHEN ${attendanceRecords.id} IS NOT NULL
             AND COALESCE(${attendanceRecords.isLateArrival}, false) = false
            THEN 1
          END)
        `.as('presentDays'),
          lateDays: sql<number>`
          COUNT(CASE
            WHEN ${attendanceRecords.id} IS NOT NULL
             AND COALESCE(${attendanceRecords.isLateArrival}, false) = true
            THEN 1
          END)
        `.as('lateDays'),
          absentDays: sql<number>`
          COUNT(${employeeShifts.id}) - COUNT(${attendanceRecords.id})
        `.as('absentDays'),
        })
        .from(employeeShifts)
        .leftJoin(employees, eq(employees.id, employeeShifts.employeeId))
        .leftJoin(shifts, eq(shifts.id, employeeShifts.shiftId))
        .leftJoin(
          attendanceRecords,
          and(
            eq(attendanceRecords.employeeId, employeeShifts.employeeId),
            eq(attendanceRecords.companyId, companyId),
            eq(
              sql`${attendanceRecords.clockIn}::date`,
              employeeShifts.shiftDate,
            ),
          ),
        )
        .where(and(...conditions))
        .groupBy(sql`TO_CHAR(${employeeShifts.shiftDate}::date, 'YYYY-MM')`)
        .execute(),

      this.db
        .select({
          employeeId: employeeShifts.employeeId,
          employeeName: sql<string>`CONCAT(${employees.firstName}, ' ', ${employees.lastName})`,
          employeeNumber: employees.employeeNumber,
          shiftName: shifts.name,
          locationName: companyLocations.name,
          startTime: shifts.startTime,
          endTime: shifts.endTime,
          expectedWorkDays: sql<number>`COUNT(${employeeShifts.id})`.as(
            'expectedWorkDays',
          ),
          presentDays: sql<number>`
          COUNT(CASE
            WHEN ${attendanceRecords.id} IS NOT NULL
             AND COALESCE(${attendanceRecords.isLateArrival}, false) = false
            THEN 1
          END)
        `.as('presentDays'),
          lateDays: sql<number>`
          COUNT(CASE
            WHEN ${attendanceRecords.id} IS NOT NULL
             AND COALESCE(${attendanceRecords.isLateArrival}, false) = true
            THEN 1
          END)
        `.as('lateDays'),
          absentDays: sql<number>`
          COUNT(${employeeShifts.id}) - COUNT(${attendanceRecords.id})
        `.as('absentDays'),
        })
        .from(employeeShifts)
        .leftJoin(employees, eq(employees.id, employeeShifts.employeeId))
        .leftJoin(shifts, eq(shifts.id, employeeShifts.shiftId))
        .leftJoin(
          attendanceRecords,
          and(
            eq(attendanceRecords.employeeId, employeeShifts.employeeId),
            eq(attendanceRecords.companyId, companyId),
            eq(
              sql`${attendanceRecords.clockIn}::date`,
              employeeShifts.shiftDate,
            ),
          ),
        )
        .leftJoin(companyLocations, eq(companyLocations.id, shifts.locationId))
        .where(and(...conditions))
        .groupBy(
          employeeShifts.employeeId,
          employees.employeeNumber,
          employees.firstName,
          employees.lastName,
          shifts.name,
          shifts.startTime,
          shifts.endTime,
          companyLocations.name,
        )
        .execute(),
    ]);

    return {
      yearMonth,
      filters,
      monthlySummary: summary[0] || {
        yearMonth,
        totalAssignedShiftDays: 0,
        uniqueEmployees: 0,
        uniqueShiftTypes: 0,
        expectedWorkDays: 0,
        presentDays: 0,
        lateDays: 0,
        absentDays: 0,
      },
      detailedBreakdown: breakdown.map((row) => ({
        ...row,
        yearMonth,
      })),
    };
  }
}
