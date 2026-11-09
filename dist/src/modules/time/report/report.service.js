"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportService = void 0;
const common_1 = require("@nestjs/common");
const drizzle_module_1 = require("../../../drizzle/drizzle.module");
const date_fns_1 = require("date-fns");
const drizzle_orm_1 = require("drizzle-orm");
const employee_shifts_service_1 = require("../employee-shifts/employee-shifts.service");
const attendance_settings_service_1 = require("../settings/attendance-settings.service");
const holidays_schema_1 = require("../../leave/schema/holidays.schema");
const schema_1 = require("../schema");
const employees_service_1 = require("../../core/employees/employees.service");
const leave_request_service_1 = require("../../leave/request/leave-request.service");
const department_service_1 = require("../../core/department/department.service");
const schema_2 = require("../../../drizzle/schema");
const date_fns_tz_1 = require("date-fns-tz");
const attendance_days_1 = require("../lib/attendance-days");
let ReportService = class ReportService {
    constructor(db, attendanceSettingsService, employeeShiftsService, employeesService, leaveRequestService, departmentsService) {
        this.db = db;
        this.attendanceSettingsService = attendanceSettingsService;
        this.employeeShiftsService = employeeShiftsService;
        this.employeesService = employeesService;
        this.leaveRequestService = leaveRequestService;
        this.departmentsService = departmentsService;
    }
    companyTz(companyId) {
        return this.attendanceSettingsService.getCompanyTimeZone(companyId);
    }
    async loadHolidayKeys(companyId, fromKey, toKey) {
        const rows = await this.db
            .select({ date: holidays_schema_1.holidays.date })
            .from(holidays_schema_1.holidays)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(holidays_schema_1.holidays.companyId, companyId), (0, drizzle_orm_1.isNull)(holidays_schema_1.holidays.companyId)), (0, drizzle_orm_1.gte)(holidays_schema_1.holidays.date, fromKey), (0, drizzle_orm_1.lte)(holidays_schema_1.holidays.date, toKey)))
            .execute();
        return new Set(rows.map((h) => String(h.date).slice(0, 10)));
    }
    async loadApprovedLeaveDays(companyId) {
        const requests = await this.leaveRequestService.findAll(companyId);
        const days = new Map();
        for (const request of requests) {
            if (String(request.status).toLowerCase() !== 'approved')
                continue;
            const keys = (0, attendance_days_1.dayKeysBetween)(String(request.startDate).slice(0, 10), String(request.endDate).slice(0, 10));
            const employeeDays = days.get(request.employeeId) ?? new Set();
            keys.forEach((key) => employeeDays.add(key));
            days.set(request.employeeId, employeeDays);
        }
        return days;
    }
    async lateBoundaryFor(employeeId, companyId, dayKey, tz, settings) {
        let startTime = settings['default_start_time'] ?? '09:00';
        let tolerance = Number(settings['late_tolerance_minutes'] ?? 10);
        if (settings['use_shifts'] ?? false) {
            const shift = await this.employeeShiftsService.getActiveShiftForEmployee(employeeId, companyId, dayKey);
            if (shift) {
                startTime = shift.startTime;
                tolerance = shift.lateToleranceMinutes ?? tolerance;
            }
        }
        return (0, attendance_days_1.zonedTimeOn)(dayKey, startTime, tz).getTime() + tolerance * 60000;
    }
    async getDailyAttendanceSummary(companyId) {
        const tz = await this.companyTz(companyId);
        const todayKey = (0, date_fns_tz_1.formatInTimeZone)(new Date(), tz, 'yyyy-MM-dd');
        const yesterdayKey = (0, date_fns_tz_1.formatInTimeZone)(new Date(Date.now() - 86400000), tz, 'yyyy-MM-dd');
        const todayStartUtc = (0, date_fns_tz_1.fromZonedTime)(`${todayKey}T00:00:00.000`, tz);
        const todayEndUtc = (0, date_fns_tz_1.fromZonedTime)(`${todayKey}T23:59:59.999`, tz);
        const yesterdayStartUtc = (0, date_fns_tz_1.fromZonedTime)(`${yesterdayKey}T00:00:00.000`, tz);
        const yesterdayEndUtc = (0, date_fns_tz_1.fromZonedTime)(`${yesterdayKey}T23:59:59.999`, tz);
        const s = await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
        const workingDaysPerWeek = Number(s['default_working_days'] ?? 5);
        const employees = await this.employeesService.findAllEmployees(companyId);
        const allEmployees = employees.filter((emp) => emp.employmentStatus === 'active');
        const [todayRecs, yesterdayRecs, summaryList, yesterdayList] = await Promise.all([
            this.db
                .select()
                .from(schema_1.attendanceRecords)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, todayStartUtc), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, todayEndUtc)))
                .execute(),
            this.db
                .select()
                .from(schema_1.attendanceRecords)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, yesterdayStartUtc), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, yesterdayEndUtc)))
                .execute(),
            this.getDailySummaryList(companyId, todayKey),
            this.getDailySummaryList(companyId, yesterdayKey),
        ]);
        const countOf = (status) => summaryList.filter((e) => e.status === status).length;
        const presentCount = countOf('present');
        const lateCount = countOf('late');
        const absentCount = countOf('absent');
        const expectedToday = presentCount + lateCount + absentCount;
        const attendanceRate = expectedToday > 0
            ? (((presentCount + lateCount) / expectedToday) * 100).toFixed(2) + '%'
            : '0%';
        const averageClockIn = (records) => {
            const times = records.flatMap((r) => r.clockIn ? [new Date(r.clockIn).getTime()] : []);
            return times.length
                ? new Date(times.reduce((a, b) => a + b, 0) / times.length)
                : null;
        };
        const averageCheckInTime = averageClockIn(todayRecs);
        const averageCheckInTimeYesterday = averageClockIn(yesterdayRecs);
        const yesterdayPresent = yesterdayRecs.length;
        const yesterdayLate = yesterdayList.filter((e) => e.status === 'late').length;
        const attendanceChangePercent = yesterdayPresent > 0
            ? Math.round(((presentCount + lateCount - yesterdayPresent) / yesterdayPresent) *
                100)
            : null;
        const lateChangePercent = yesterdayLate > 0
            ? Math.round(((lateCount - yesterdayLate) / yesterdayLate) * 100)
            : null;
        const last7DayKeys = (0, date_fns_1.eachDayOfInterval)({
            start: (0, date_fns_1.subDays)(new Date(), 6),
            end: new Date(),
        }).map((d) => (0, date_fns_tz_1.formatInTimeZone)(d, tz, 'yyyy-MM-dd'));
        const last7StartUtc = (0, date_fns_tz_1.fromZonedTime)(`${last7DayKeys[0]}T00:00:00.000`, tz);
        const last7EndUtc = (0, date_fns_tz_1.fromZonedTime)(`${last7DayKeys[last7DayKeys.length - 1]}T23:59:59.999`, tz);
        const last7Recs = await this.db
            .select({
            clockIn: schema_1.attendanceRecords.clockIn,
        })
            .from(schema_1.attendanceRecords)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, last7StartUtc), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, last7EndUtc)))
            .execute();
        const byDayCount = new Map();
        for (const r of last7Recs) {
            const k = (0, date_fns_tz_1.formatInTimeZone)(new Date(r.clockIn), tz, 'yyyy-MM-dd');
            byDayCount.set(k, (byDayCount.get(k) ?? 0) + 1);
        }
        const sevenDayTrend = last7DayKeys.map((k) => Number((((byDayCount.get(k) ?? 0) / Math.max(allEmployees.length, 1)) *
            100).toFixed(2)));
        const todayLocalDate = new Date((0, date_fns_tz_1.fromZonedTime)(`${todayKey}T12:00:00.000`, tz));
        const dayOfWeek = Number((0, date_fns_tz_1.formatInTimeZone)(todayLocalDate, tz, 'i'));
        const mondayLocal = new Date(todayLocalDate.getTime() - (dayOfWeek - 1) * 86400000);
        const mondayKey = (0, date_fns_tz_1.formatInTimeZone)(mondayLocal, tz, 'yyyy-MM-dd');
        const wtdStartUtc = (0, date_fns_tz_1.fromZonedTime)(`${mondayKey}T00:00:00.000`, tz);
        const wtdEndUtc = todayEndUtc;
        const wtdRecs = await this.db
            .select({ clockIn: schema_1.attendanceRecords.clockIn })
            .from(schema_1.attendanceRecords)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, wtdStartUtc), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, wtdEndUtc)))
            .execute();
        const thirtyDaysAgoKey = (0, date_fns_tz_1.formatInTimeZone)((0, date_fns_1.subDays)(new Date(), 29), tz, 'yyyy-MM-dd');
        const workingDayOptions = {
            holidays: await this.loadHolidayKeys(companyId, thirtyDaysAgoKey, todayKey),
            workingDaysPerWeek,
        };
        const wtdKeys = new Set((0, attendance_days_1.workingDayKeys)(mondayKey, todayKey, workingDayOptions));
        const wtdAttended = wtdRecs.filter((r) => wtdKeys.has((0, date_fns_tz_1.formatInTimeZone)(new Date(r.clockIn), tz, 'yyyy-MM-dd'))).length;
        const wtdExpected = allEmployees.length * wtdKeys.size;
        const wtdAttendanceRate = (wtdExpected ? (wtdAttended / wtdExpected) * 100 : 0).toFixed(2) + '%';
        const monthStartKey = (0, date_fns_tz_1.formatInTimeZone)(new Date(), tz, 'yyyy-MM-01');
        const monthStartUtc = (0, date_fns_tz_1.fromZonedTime)(`${monthStartKey}T00:00:00.000`, tz);
        const overtimeAgg = await this.db
            .select({
            total: (0, drizzle_orm_1.sql) `COALESCE(SUM(${schema_1.attendanceRecords.overtimeMinutes}), 0)`,
        })
            .from(schema_1.attendanceRecords)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, monthStartUtc), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, todayEndUtc)))
            .execute();
        const totalOvertimeMinutes = Number(overtimeAgg[0]?.total || 0);
        const overtimeThisMonth = `${Math.floor(totalOvertimeMinutes / 60)} hrs`;
        const topLateAgg = await this.db
            .select({
            employeeId: schema_1.attendanceRecords.employeeId,
            count: (0, drizzle_orm_1.sql) `COUNT(*)`,
        })
            .from(schema_1.attendanceRecords)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, monthStartUtc), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, todayEndUtc), (0, drizzle_orm_1.eq)(schema_1.attendanceRecords.isLateArrival, true)))
            .groupBy(schema_1.attendanceRecords.employeeId)
            .orderBy((0, drizzle_orm_1.sql) `COUNT(*) DESC`)
            .limit(5)
            .execute();
        const topLateArrivals = topLateAgg.map((entry) => {
            const emp = allEmployees.find((e) => e.id === entry.employeeId);
            return `${emp?.firstName ?? ''} ${emp?.lastName ?? ''} (${entry.count})`;
        });
        const deptMap = {};
        summaryList.forEach((e) => {
            if (!['present', 'late', 'absent'].includes(e.status))
                return;
            deptMap[e.department] ??= { pres: 0, tot: 0 };
            if (e.status !== 'absent')
                deptMap[e.department].pres++;
            deptMap[e.department].tot++;
        });
        const departmentRates = Object.entries(deptMap).map(([dept, data]) => ({
            department: dept,
            rate: ((data.pres / Math.max(data.tot, 1)) * 100).toFixed(2) + '%',
        }));
        const thirtyDaysAgoUtc = (0, date_fns_tz_1.fromZonedTime)(`${thirtyDaysAgoKey}T00:00:00.000`, tz);
        const recs30 = await this.db
            .select({
            employeeId: schema_1.attendanceRecords.employeeId,
            clockIn: schema_1.attendanceRecords.clockIn,
        })
            .from(schema_1.attendanceRecords)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, thirtyDaysAgoUtc), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, todayEndUtc)))
            .execute();
        const expectedDays30 = (0, attendance_days_1.workingDayKeys)(thirtyDaysAgoKey, todayKey, workingDayOptions);
        const expectedSet30 = new Set(expectedDays30);
        const leaveDays = await this.loadApprovedLeaveDays(companyId);
        let expectedAttendance30 = 0;
        for (const emp of allEmployees) {
            const onLeave = leaveDays.get(emp.id);
            expectedAttendance30 += expectedDays30.filter((key) => !onLeave?.has(key)).length;
        }
        const activeIds = new Set(allEmployees.map((emp) => emp.id));
        const attended30 = new Set(recs30.flatMap((r) => {
            const key = (0, date_fns_tz_1.formatInTimeZone)(new Date(r.clockIn), tz, 'yyyy-MM-dd');
            return activeIds.has(r.employeeId) &&
                expectedSet30.has(key) &&
                !leaveDays.get(r.employeeId)?.has(key)
                ? [`${r.employeeId}|${key}`]
                : [];
        }));
        const absences = Math.max(expectedAttendance30 - attended30.size, 0);
        const rolling30DayAbsenteeismRate = ((absences / Math.max(expectedAttendance30, 1)) * 100).toFixed(2) + '%';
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
    async getDailySummaryList(companyId, date) {
        const tz = await this.companyTz(companyId);
        const dayKey = date.includes('T')
            ? (0, date_fns_tz_1.formatInTimeZone)(new Date(date), tz, 'yyyy-MM-dd')
            : date;
        const startOfDayUtc = (0, date_fns_tz_1.fromZonedTime)(`${dayKey}T00:00:00.000`, tz);
        const endOfDayUtc = (0, date_fns_tz_1.fromZonedTime)(`${dayKey}T23:59:59.999`, tz);
        const s = await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
        const isWeekend = (0, attendance_days_1.isWeekendKey)(dayKey, Number(s['default_working_days'] ?? 5));
        const [employees, departments, attendance, holidayKeys, leaveDays] = await Promise.all([
            this.employeesService.findAllEmployees(companyId),
            this.departmentsService.findAll(companyId),
            this.db
                .select()
                .from(schema_1.attendanceRecords)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, startOfDayUtc), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, endOfDayUtc)))
                .execute(),
            this.loadHolidayKeys(companyId, dayKey, dayKey),
            this.loadApprovedLeaveDays(companyId),
        ]);
        const allEmployees = employees.filter((emp) => emp.employmentStatus === 'active');
        return Promise.all(allEmployees.map(async (emp) => {
            const rec = attendance.find((r) => r.employeeId === emp.id);
            const dept = departments.find((d) => d.id === emp.departmentId);
            const ci = rec?.clockIn ? new Date(rec.clockIn) : null;
            const co = rec?.clockOut ? new Date(rec.clockOut) : null;
            let status = 'absent';
            if (ci) {
                const boundary = await this.lateBoundaryFor(emp.id, companyId, dayKey, tz, s);
                status = ci.getTime() > boundary ? 'late' : 'present';
            }
            else if (isWeekend) {
                status = 'weekend';
            }
            else if (holidayKeys.has(dayKey)) {
                status = 'holiday';
            }
            else if (leaveDays.get(emp.id)?.has(dayKey)) {
                status = 'on_leave';
            }
            return {
                employeeId: emp.id,
                employeeNumber: emp.employeeNumber,
                name: `${emp.firstName} ${emp.lastName}`,
                department: dept?.name ?? 'Unknown',
                checkInTime: ci ? (0, date_fns_tz_1.formatInTimeZone)(ci, tz, 'HH:mm:ss') : null,
                checkOutTime: co ? (0, date_fns_tz_1.formatInTimeZone)(co, tz, 'HH:mm:ss') : null,
                status,
                totalWorkedMinutes: ci && co ? Math.floor((co.getTime() - ci.getTime()) / 60000) : null,
            };
        }));
    }
    async getMonthlyAttendanceSummary(companyId, yearMonth) {
        const tz = await this.companyTz(companyId);
        const [year, month] = yearMonth.split('-').map(Number);
        const firstKey = `${yearMonth}-01`;
        const lastKey = `${yearMonth}-${String(new Date(year, month, 0).getDate()).padStart(2, '0')}`;
        const todayKey = (0, date_fns_tz_1.formatInTimeZone)(new Date(), tz, 'yyyy-MM-dd');
        const startOfMonthDay = (0, date_fns_tz_1.fromZonedTime)(`${firstKey}T00:00:00.000`, tz);
        const endOfMonthDay = (0, date_fns_tz_1.fromZonedTime)(`${lastKey}T23:59:59.999`, tz);
        const s = await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
        const useShifts = s['use_shifts'] ?? false;
        const defaultStartTimeStr = s['default_start_time'] ?? '09:00';
        const defaultWorkingDays = Number(s['default_working_days'] ?? 5);
        const lateToleranceMins = Number(s['late_tolerance_minutes'] ?? 10);
        const allowOvertime = Boolean(s['allow_overtime']);
        const overtimeRate = Number(s['overtime_rate'] ?? 1.0);
        const holidaySet = await this.loadHolidayKeys(companyId, firstKey, lastKey);
        const leaveMap = await this.loadApprovedLeaveDays(companyId);
        const recs = await this.db
            .select()
            .from(schema_1.attendanceRecords)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, startOfMonthDay), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, endOfMonthDay)))
            .execute();
        const attendanceMap = new Map();
        for (const rec of recs) {
            const dayKey = (0, date_fns_tz_1.formatInTimeZone)(rec.clockIn, tz, 'yyyy-MM-dd');
            if (!attendanceMap.has(rec.employeeId)) {
                attendanceMap.set(rec.employeeId, new Map());
            }
            attendanceMap.get(rec.employeeId).set(dayKey, rec);
        }
        const emps = await this.employeesService.findAllEmployees(companyId);
        const allDates = (0, attendance_days_1.dayKeysBetween)(firstKey, lastKey < todayKey ? lastKey : todayKey);
        const results = [];
        for (const emp of emps) {
            let present = 0;
            let late = 0;
            let absent = 0;
            let onLeave = 0;
            let holidaysCount = 0;
            let penalties = 0;
            for (const dateKey of allDates) {
                if ((0, attendance_days_1.isWeekendKey)(dateKey, defaultWorkingDays))
                    continue;
                if (holidaySet.has(dateKey)) {
                    holidaysCount++;
                    continue;
                }
                if (leaveMap.get(emp.id)?.has(dateKey)) {
                    onLeave++;
                    continue;
                }
                const empMap = attendanceMap.get(emp.id) ?? new Map();
                const rec = empMap.get(dateKey);
                if (!rec || !rec.clockIn) {
                    absent++;
                    continue;
                }
                let { startTime, tolerance } = {
                    startTime: defaultStartTimeStr,
                    tolerance: lateToleranceMins,
                };
                if (useShifts) {
                    const shift = await this.employeeShiftsService.getActiveShiftForEmployee(emp.id, companyId, dateKey);
                    if (shift) {
                        startTime = shift.startTime;
                        tolerance = shift.lateToleranceMinutes ?? lateToleranceMins;
                    }
                }
                const shiftStart = (0, attendance_days_1.zonedTimeOn)(dateKey, startTime, tz);
                const checkIn = new Date(rec.clockIn);
                const diffMins = (checkIn.getTime() - shiftStart.getTime()) / 60000;
                if (diffMins <= tolerance) {
                    present++;
                }
                else {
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
            });
        }
        return results;
    }
    async getLast6MonthsAttendanceSummary(companyId) {
        const tz = await this.companyTz(companyId);
        const now = new Date();
        const rangeStart = (0, date_fns_1.startOfMonth)(new Date(now.getFullYear(), now.getMonth() - 5, 1));
        const rangeEnd = (0, date_fns_1.endOfMonth)(now);
        const s = await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
        const useShifts = s['use_shifts'] ?? false;
        const defaultStartTimeStr = s['default_start_time'] ?? '09:00';
        const defaultWorkingDays = Number(s['default_working_days'] ?? 5);
        const lateToleranceMins = Number(s['late_tolerance_minutes'] ?? 10);
        const [allEmployees, leaves, holidayRows, attendanceRows, shiftRows] = await Promise.all([
            this.employeesService.findAllEmployees(companyId),
            this.leaveRequestService.findAll(companyId),
            this.db
                .select({ date: holidays_schema_1.holidays.date })
                .from(holidays_schema_1.holidays)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.or)((0, drizzle_orm_1.eq)(holidays_schema_1.holidays.companyId, companyId), (0, drizzle_orm_1.isNull)(holidays_schema_1.holidays.companyId)), (0, drizzle_orm_1.gte)(holidays_schema_1.holidays.date, (0, date_fns_1.format)(rangeStart, 'yyyy-MM-dd')), (0, drizzle_orm_1.lte)(holidays_schema_1.holidays.date, (0, date_fns_1.format)(rangeEnd, 'yyyy-MM-dd'))))
                .execute(),
            this.db
                .select({
                employeeId: schema_1.attendanceRecords.employeeId,
                day: (0, drizzle_orm_1.sql) `TO_CHAR(${schema_1.attendanceRecords.clockIn}, 'YYYY-MM-DD')`.as('day'),
                firstClockIn: (0, drizzle_orm_1.sql) `MIN(${schema_1.attendanceRecords.clockIn})`.as('first_clock_in'),
            })
                .from(schema_1.attendanceRecords)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, rangeStart), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, rangeEnd)))
                .groupBy(schema_1.attendanceRecords.employeeId, (0, drizzle_orm_1.sql) `TO_CHAR(${schema_1.attendanceRecords.clockIn}, 'YYYY-MM-DD')`)
                .execute(),
            useShifts
                ? this.db
                    .select({
                    employeeId: schema_1.employeeShifts.employeeId,
                    shiftDate: schema_1.employeeShifts.shiftDate,
                    startTime: schema_1.shifts.startTime,
                    lateToleranceMinutes: schema_1.shifts.lateToleranceMinutes,
                })
                    .from(schema_1.employeeShifts)
                    .innerJoin(schema_1.shifts, (0, drizzle_orm_1.eq)(schema_1.shifts.id, schema_1.employeeShifts.shiftId))
                    .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.employeeShifts.companyId, companyId), (0, drizzle_orm_1.eq)(schema_1.employeeShifts.isDeleted, false), (0, drizzle_orm_1.gte)(schema_1.employeeShifts.shiftDate, (0, date_fns_1.format)(rangeStart, 'yyyy-MM-dd')), (0, drizzle_orm_1.lte)(schema_1.employeeShifts.shiftDate, (0, date_fns_1.format)(rangeEnd, 'yyyy-MM-dd'))))
                    .execute()
                : Promise.resolve([]),
        ]);
        const holidaySet = new Set(holidayRows.map((h) => h.date));
        const leaveMap = new Map();
        for (const lr of leaves) {
            if (String(lr.status).toLowerCase() !== 'approved')
                continue;
            const from = new Date(lr.startDate);
            const to = new Date(lr.endDate);
            for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
                const key = (0, date_fns_1.format)(d, 'yyyy-MM-dd');
                if (!leaveMap.has(lr.employeeId))
                    leaveMap.set(lr.employeeId, new Set());
                leaveMap.get(lr.employeeId).add(key);
            }
        }
        const shiftMap = new Map();
        for (const row of shiftRows) {
            shiftMap.set(`${row.employeeId}|${row.shiftDate}`, {
                startTime: row.startTime,
                lateToleranceMinutes: row.lateToleranceMinutes,
            });
        }
        const isWorkingDay = (dayKey) => {
            if (holidaySet.has(dayKey))
                return false;
            if (defaultWorkingDays < 7) {
                const dayName = (0, date_fns_1.format)((0, date_fns_1.parseISO)(dayKey), 'EEE');
                if (dayName === 'Sat' || dayName === 'Sun')
                    return false;
            }
            return true;
        };
        const byMonth = new Map();
        const attendedByMonth = new Map();
        for (const row of attendanceRows) {
            const dayKey = row.day;
            if (!isWorkingDay(dayKey))
                continue;
            if (leaveMap.get(row.employeeId)?.has(dayKey))
                continue;
            const monthKey = dayKey.slice(0, 7);
            const bucket = byMonth.get(monthKey) ?? { present: 0, late: 0 };
            const override = useShifts
                ? shiftMap.get(`${row.employeeId}|${dayKey}`)
                : undefined;
            const startTime = override?.startTime ?? defaultStartTimeStr;
            const tolerance = override?.lateToleranceMinutes ?? lateToleranceMins;
            const shiftStart = (0, attendance_days_1.zonedTimeOn)(dayKey, startTime, tz);
            const diffMins = (new Date(row.firstClockIn).getTime() - shiftStart.getTime()) / 60000;
            if (diffMins <= tolerance)
                bucket.present++;
            else
                bucket.late++;
            byMonth.set(monthKey, bucket);
            attendedByMonth.set(monthKey, (attendedByMonth.get(monthKey) ?? 0) + 1);
        }
        const summaries = [];
        for (let i = 5; i >= 0; i--) {
            const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const start = (0, date_fns_1.startOfMonth)(date);
            const end = (0, date_fns_1.endOfMonth)(date);
            const monthKey = (0, date_fns_1.format)(start, 'yyyy-MM');
            const workingDays = (0, date_fns_1.eachDayOfInterval)({ start, end })
                .map((d) => (0, date_fns_1.format)(d, 'yyyy-MM-dd'))
                .filter(isWorkingDay);
            let expected = 0;
            for (const emp of allEmployees) {
                const empLeave = leaveMap.get(emp.id);
                for (const dayKey of workingDays) {
                    if (empLeave?.has(dayKey))
                        continue;
                    expected++;
                }
            }
            const tallies = byMonth.get(monthKey) ?? { present: 0, late: 0 };
            const attended = attendedByMonth.get(monthKey) ?? 0;
            summaries.push({
                month: (0, date_fns_1.format)(start, 'MMMM'),
                present: tallies.present,
                late: tallies.late,
                absent: Math.max(0, expected - attended),
            });
        }
        return summaries;
    }
    async getLateArrivalsReport(companyId, yearMonth) {
        const [year, month] = yearMonth.split('-').map(Number);
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0);
        const lateArrivals = await this.db
            .select({
            employeeId: schema_1.attendanceRecords.employeeId,
            employeeNumber: schema_2.employees.employeeNumber,
            name: (0, drizzle_orm_1.sql) `${schema_2.employees.firstName} || ' ' || ${schema_2.employees.lastName}`,
            clockIn: schema_1.attendanceRecords.clockIn,
        })
            .from(schema_1.attendanceRecords)
            .innerJoin(schema_2.employees, (0, drizzle_orm_1.eq)(schema_1.attendanceRecords.employeeId, schema_2.employees.id))
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, start), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, end), (0, drizzle_orm_1.eq)(schema_1.attendanceRecords.isLateArrival, true)))
            .execute();
        return lateArrivals;
    }
    async getOvertimeReport(companyId, yearMonth) {
        const [year, month] = yearMonth.split('-').map(Number);
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0);
        const overtimeRecords = await this.db
            .select({
            employeeId: schema_1.attendanceRecords.employeeId,
            clockIn: schema_1.attendanceRecords.clockIn,
            overtimeMinutes: schema_1.attendanceRecords.overtimeMinutes,
        })
            .from(schema_1.attendanceRecords)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, start), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, end), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.overtimeMinutes, 1)))
            .execute();
        return overtimeRecords;
    }
    async getAbsenteeismReport(companyId, startDate, endDate) {
        const startOfMonthDay = new Date(startDate);
        startOfMonthDay.setHours(0, 0, 0, 0);
        const endOfMonthDay = new Date(endDate);
        endOfMonthDay.setHours(23, 59, 59, 999);
        const allEmployees = await this.employeesService.findAllEmployees(companyId);
        const attendanceRecordsList = await this.db
            .select({
            employeeId: schema_1.attendanceRecords.employeeId,
            clockIn: schema_1.attendanceRecords.clockIn,
        })
            .from(schema_1.attendanceRecords)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, startOfMonthDay), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, endOfMonthDay)))
            .execute();
        const attendanceSet = new Set(attendanceRecordsList.map((rec) => `${rec.employeeId}-${rec.clockIn.toISOString().split('T')[0]}`));
        const days = (0, date_fns_1.eachDayOfInterval)({
            start: (0, date_fns_1.parseISO)(startDate),
            end: (0, date_fns_1.parseISO)(endDate),
        }).map((d) => (0, date_fns_1.format)(d, 'yyyy-MM-dd'));
        const absenteeismReport = [];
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
    async getDepartmentAttendanceSummary(companyId, yearMonth) {
        const tz = await this.companyTz(companyId);
        const [year, month] = yearMonth.split('-').map(Number);
        const firstKey = `${yearMonth}-01`;
        const lastKey = `${yearMonth}-${String(new Date(year, month, 0).getDate()).padStart(2, '0')}`;
        const todayKey = (0, date_fns_tz_1.formatInTimeZone)(new Date(), tz, 'yyyy-MM-dd');
        const s = await this.attendanceSettingsService.getAllAttendanceSettings(companyId);
        const [employees, departments, holidayKeys, leaveDays, recs] = await Promise.all([
            this.employeesService.findAllEmployees(companyId),
            this.departmentsService.findAll(companyId),
            this.loadHolidayKeys(companyId, firstKey, lastKey),
            this.loadApprovedLeaveDays(companyId),
            this.db
                .select({
                employeeId: schema_1.attendanceRecords.employeeId,
                clockIn: schema_1.attendanceRecords.clockIn,
            })
                .from(schema_1.attendanceRecords)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.gte)(schema_1.attendanceRecords.clockIn, (0, date_fns_tz_1.fromZonedTime)(`${firstKey}T00:00:00.000`, tz)), (0, drizzle_orm_1.lte)(schema_1.attendanceRecords.clockIn, (0, date_fns_tz_1.fromZonedTime)(`${lastKey}T23:59:59.999`, tz))))
                .execute(),
        ]);
        const expectedDays = (0, attendance_days_1.workingDayKeys)(firstKey, lastKey < todayKey ? lastKey : todayKey, {
            holidays: holidayKeys,
            workingDaysPerWeek: Number(s['default_working_days'] ?? 5),
        });
        const attendedByEmployee = new Map();
        for (const rec of recs) {
            const key = (0, date_fns_tz_1.formatInTimeZone)(new Date(rec.clockIn), tz, 'yyyy-MM-dd');
            const days = attendedByEmployee.get(rec.employeeId) ?? new Set();
            days.add(key);
            attendedByEmployee.set(rec.employeeId, days);
        }
        const departmentMap = {};
        for (const emp of employees) {
            if (emp.employmentStatus !== 'active')
                continue;
            const deptName = departments.find((d) => d.id === emp.departmentId)?.name ?? 'Unknown';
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
    async getCombinedAttendanceReports(companyId, yearMonth, startDate, endDate) {
        const today = new Date().toISOString().split('T')[0];
        const ym = yearMonth ?? today.slice(0, 7);
        const defaultStart = new Date(Date.now() - 7 * 86400000)
            .toISOString()
            .split('T')[0];
        const start = startDate ?? defaultStart;
        const end = endDate ?? today;
        const [dailySummary, monthlySummary, lateArrivals, overtime, absenteeism, departmentSummary,] = await Promise.all([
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
    async getShiftDashboardSummaryByMonth(companyId, yearMonth, filters) {
        const from = `${yearMonth}-01`;
        const to = new Date(new Date(from).getFullYear(), new Date(from).getMonth() + 1, 0)
            .toISOString()
            .split('T')[0];
        const conditions = [
            (0, drizzle_orm_1.eq)(schema_1.employeeShifts.companyId, companyId),
            (0, drizzle_orm_1.eq)(schema_1.employeeShifts.isDeleted, false),
            (0, drizzle_orm_1.gte)(schema_1.employeeShifts.shiftDate, from),
            (0, drizzle_orm_1.lte)(schema_1.employeeShifts.shiftDate, to),
        ];
        if (filters?.locationId) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.shifts.locationId, filters.locationId));
        }
        if (filters?.departmentId) {
            conditions.push((0, drizzle_orm_1.eq)(schema_2.employees.departmentId, filters.departmentId));
        }
        const [summary, breakdown] = await Promise.all([
            this.db
                .select({
                yearMonth: (0, drizzle_orm_1.sql) `TO_CHAR(${schema_1.employeeShifts.shiftDate}, 'YYYY-MM')`.as('yearMonth'),
                totalShifts: (0, drizzle_orm_1.sql) `COUNT(*)`.as('totalShifts'),
                uniqueEmployees: (0, drizzle_orm_1.sql) `COUNT(DISTINCT ${schema_1.employeeShifts.employeeId})`.as('uniqueEmployees'),
                uniqueShiftTypes: (0, drizzle_orm_1.sql) `COUNT(DISTINCT ${schema_1.employeeShifts.shiftId})`.as('uniqueShiftTypes'),
            })
                .from(schema_1.employeeShifts)
                .leftJoin(schema_2.employees, (0, drizzle_orm_1.eq)(schema_2.employees.id, schema_1.employeeShifts.employeeId))
                .leftJoin(schema_1.shifts, (0, drizzle_orm_1.eq)(schema_1.shifts.id, schema_1.employeeShifts.shiftId))
                .where((0, drizzle_orm_1.and)(...conditions))
                .groupBy((0, drizzle_orm_1.sql) `TO_CHAR(${schema_1.employeeShifts.shiftDate}, 'YYYY-MM')`)
                .execute(),
            this.db
                .select({
                employeeId: schema_1.employeeShifts.employeeId,
                employeeName: (0, drizzle_orm_1.sql) `CONCAT(${schema_2.employees.firstName}, ' ', ${schema_2.employees.lastName})`,
                shiftName: schema_1.shifts.name,
                locationName: schema_2.companyLocations.name,
                startTime: schema_1.shifts.startTime,
                endTime: schema_1.shifts.endTime,
                daysScheduled: (0, drizzle_orm_1.sql) `COUNT(*)`,
                daysPresent: (0, drizzle_orm_1.sql) `COUNT(${schema_1.attendanceRecords.id})`,
            })
                .from(schema_1.employeeShifts)
                .leftJoin(schema_2.employees, (0, drizzle_orm_1.eq)(schema_2.employees.id, schema_1.employeeShifts.employeeId))
                .leftJoin(schema_1.shifts, (0, drizzle_orm_1.eq)(schema_1.shifts.id, schema_1.employeeShifts.shiftId))
                .leftJoin(schema_1.attendanceRecords, (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.employeeId, schema_1.employeeShifts.employeeId), (0, drizzle_orm_1.eq)((0, drizzle_orm_1.sql) `${schema_1.attendanceRecords.clockIn}::date`, schema_1.employeeShifts.shiftDate), (0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId)))
                .leftJoin(schema_2.companyLocations, (0, drizzle_orm_1.eq)(schema_2.companyLocations.id, schema_1.shifts.locationId))
                .where((0, drizzle_orm_1.and)(...conditions))
                .groupBy(schema_1.employeeShifts.employeeId, schema_2.employees.firstName, schema_2.employees.lastName, schema_1.shifts.name, schema_1.shifts.startTime, schema_1.shifts.endTime, schema_2.companyLocations.name)
                .execute(),
        ]);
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
    async getShiftDetailedDailyReport(companyId, yearMonth, filters) {
        const tz = await this.companyTz(companyId);
        const from = `${yearMonth}-01`;
        const to = new Date(new Date(from).getFullYear(), new Date(from).getMonth() + 1, 0)
            .toISOString()
            .split('T')[0];
        const conditions = [
            (0, drizzle_orm_1.eq)(schema_1.employeeShifts.companyId, companyId),
            (0, drizzle_orm_1.eq)(schema_1.employeeShifts.isDeleted, false),
            (0, drizzle_orm_1.gte)(schema_1.employeeShifts.shiftDate, from),
            (0, drizzle_orm_1.lte)(schema_1.employeeShifts.shiftDate, to),
        ];
        if (filters?.locationId) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.shifts.locationId, filters.locationId));
        }
        if (filters?.departmentId) {
            conditions.push((0, drizzle_orm_1.eq)(schema_2.employees.departmentId, filters.departmentId));
        }
        const rows = await this.db
            .select({
            employeeNumber: schema_2.employees.employeeNumber,
            employeeName: (0, drizzle_orm_1.sql) `CONCAT(${schema_2.employees.firstName}, ' ', ${schema_2.employees.lastName})`,
            date: schema_1.employeeShifts.shiftDate,
            shiftName: schema_1.shifts.name,
            locationName: schema_2.companyLocations.name,
            expectedStart: schema_1.shifts.startTime,
            expectedEnd: schema_1.shifts.endTime,
            clockIn: schema_1.attendanceRecords.clockIn,
            clockOut: schema_1.attendanceRecords.clockOut,
            isLateArrival: schema_1.attendanceRecords.isLateArrival,
            workDurationMinutes: schema_1.attendanceRecords.workDurationMinutes,
            latenessMinutes: (0, drizzle_orm_1.sql) `
          CASE
            WHEN ${schema_1.attendanceRecords.clockIn} IS NOT NULL
             AND COALESCE(${schema_1.attendanceRecords.isLateArrival}, false) = true
            THEN GREATEST(0, ROUND(
              EXTRACT(EPOCH FROM (
                ${schema_1.attendanceRecords.clockIn}
                - (${schema_1.employeeShifts.shiftDate}::date + ${schema_1.shifts.startTime}::time)
              )) / 60
            ))
            ELSE 0
          END
        `.as('latenessMinutes'),
        })
            .from(schema_1.employeeShifts)
            .leftJoin(schema_2.employees, (0, drizzle_orm_1.eq)(schema_2.employees.id, schema_1.employeeShifts.employeeId))
            .leftJoin(schema_1.shifts, (0, drizzle_orm_1.eq)(schema_1.shifts.id, schema_1.employeeShifts.shiftId))
            .leftJoin(schema_1.attendanceRecords, (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.employeeId, schema_1.employeeShifts.employeeId), (0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.eq)((0, drizzle_orm_1.sql) `${schema_1.attendanceRecords.clockIn}::date`, schema_1.employeeShifts.shiftDate)))
            .leftJoin(schema_2.companyLocations, (0, drizzle_orm_1.eq)(schema_2.companyLocations.id, schema_1.shifts.locationId))
            .where((0, drizzle_orm_1.and)(...conditions))
            .orderBy(schema_2.employees.lastName, schema_2.employees.firstName, schema_1.employeeShifts.shiftDate)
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
                ? (0, date_fns_tz_1.formatInTimeZone)(new Date(row.clockIn), tz, 'HH:mm:ss')
                : null,
            clockOut: row.clockOut
                ? (0, date_fns_tz_1.formatInTimeZone)(new Date(row.clockOut), tz, 'HH:mm:ss')
                : null,
            status: row.clockIn == null
                ? 'Absent'
                : row.isLateArrival
                    ? 'Late'
                    : 'Present',
            latenessMinutes: Number(row.latenessMinutes ?? 0),
            hoursWorked: row.workDurationMinutes != null
                ? `${Math.floor(row.workDurationMinutes / 60)}h ${row.workDurationMinutes % 60}m`
                : null,
        }));
    }
    async getShiftDashboardSummaryByMonthForDL(companyId, yearMonth, filters) {
        const from = `${yearMonth}-01`;
        const to = new Date(new Date(from).getFullYear(), new Date(from).getMonth() + 1, 0)
            .toISOString()
            .split('T')[0];
        const conditions = [
            (0, drizzle_orm_1.eq)(schema_1.employeeShifts.companyId, companyId),
            (0, drizzle_orm_1.eq)(schema_1.employeeShifts.isDeleted, false),
            (0, drizzle_orm_1.gte)(schema_1.employeeShifts.shiftDate, from),
            (0, drizzle_orm_1.lte)(schema_1.employeeShifts.shiftDate, to),
        ];
        if (filters?.locationId) {
            conditions.push((0, drizzle_orm_1.eq)(schema_1.shifts.locationId, filters.locationId));
        }
        if (filters?.departmentId) {
            conditions.push((0, drizzle_orm_1.eq)(schema_2.employees.departmentId, filters.departmentId));
        }
        const [summary, breakdown] = await Promise.all([
            this.db
                .select({
                yearMonth: (0, drizzle_orm_1.sql) `TO_CHAR(${schema_1.employeeShifts.shiftDate}::date, 'YYYY-MM')`.as('yearMonth'),
                totalAssignedShiftDays: (0, drizzle_orm_1.sql) `COUNT(${schema_1.employeeShifts.id})`.as('totalAssignedShiftDays'),
                uniqueEmployees: (0, drizzle_orm_1.sql) `COUNT(DISTINCT ${schema_1.employeeShifts.employeeId})`.as('uniqueEmployees'),
                uniqueShiftTypes: (0, drizzle_orm_1.sql) `COUNT(DISTINCT ${schema_1.employeeShifts.shiftId})`.as('uniqueShiftTypes'),
                expectedWorkDays: (0, drizzle_orm_1.sql) `COUNT(${schema_1.employeeShifts.id})`.as('expectedWorkDays'),
                presentDays: (0, drizzle_orm_1.sql) `
          COUNT(CASE
            WHEN ${schema_1.attendanceRecords.id} IS NOT NULL
             AND COALESCE(${schema_1.attendanceRecords.isLateArrival}, false) = false
            THEN 1
          END)
        `.as('presentDays'),
                lateDays: (0, drizzle_orm_1.sql) `
          COUNT(CASE
            WHEN ${schema_1.attendanceRecords.id} IS NOT NULL
             AND COALESCE(${schema_1.attendanceRecords.isLateArrival}, false) = true
            THEN 1
          END)
        `.as('lateDays'),
                absentDays: (0, drizzle_orm_1.sql) `
          COUNT(${schema_1.employeeShifts.id}) - COUNT(${schema_1.attendanceRecords.id})
        `.as('absentDays'),
            })
                .from(schema_1.employeeShifts)
                .leftJoin(schema_2.employees, (0, drizzle_orm_1.eq)(schema_2.employees.id, schema_1.employeeShifts.employeeId))
                .leftJoin(schema_1.shifts, (0, drizzle_orm_1.eq)(schema_1.shifts.id, schema_1.employeeShifts.shiftId))
                .leftJoin(schema_1.attendanceRecords, (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.employeeId, schema_1.employeeShifts.employeeId), (0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.eq)((0, drizzle_orm_1.sql) `${schema_1.attendanceRecords.clockIn}::date`, schema_1.employeeShifts.shiftDate)))
                .where((0, drizzle_orm_1.and)(...conditions))
                .groupBy((0, drizzle_orm_1.sql) `TO_CHAR(${schema_1.employeeShifts.shiftDate}::date, 'YYYY-MM')`)
                .execute(),
            this.db
                .select({
                employeeId: schema_1.employeeShifts.employeeId,
                employeeName: (0, drizzle_orm_1.sql) `CONCAT(${schema_2.employees.firstName}, ' ', ${schema_2.employees.lastName})`,
                employeeNumber: schema_2.employees.employeeNumber,
                shiftName: schema_1.shifts.name,
                locationName: schema_2.companyLocations.name,
                startTime: schema_1.shifts.startTime,
                endTime: schema_1.shifts.endTime,
                expectedWorkDays: (0, drizzle_orm_1.sql) `COUNT(${schema_1.employeeShifts.id})`.as('expectedWorkDays'),
                presentDays: (0, drizzle_orm_1.sql) `
          COUNT(CASE
            WHEN ${schema_1.attendanceRecords.id} IS NOT NULL
             AND COALESCE(${schema_1.attendanceRecords.isLateArrival}, false) = false
            THEN 1
          END)
        `.as('presentDays'),
                lateDays: (0, drizzle_orm_1.sql) `
          COUNT(CASE
            WHEN ${schema_1.attendanceRecords.id} IS NOT NULL
             AND COALESCE(${schema_1.attendanceRecords.isLateArrival}, false) = true
            THEN 1
          END)
        `.as('lateDays'),
                absentDays: (0, drizzle_orm_1.sql) `
          COUNT(${schema_1.employeeShifts.id}) - COUNT(${schema_1.attendanceRecords.id})
        `.as('absentDays'),
            })
                .from(schema_1.employeeShifts)
                .leftJoin(schema_2.employees, (0, drizzle_orm_1.eq)(schema_2.employees.id, schema_1.employeeShifts.employeeId))
                .leftJoin(schema_1.shifts, (0, drizzle_orm_1.eq)(schema_1.shifts.id, schema_1.employeeShifts.shiftId))
                .leftJoin(schema_1.attendanceRecords, (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.attendanceRecords.employeeId, schema_1.employeeShifts.employeeId), (0, drizzle_orm_1.eq)(schema_1.attendanceRecords.companyId, companyId), (0, drizzle_orm_1.eq)((0, drizzle_orm_1.sql) `${schema_1.attendanceRecords.clockIn}::date`, schema_1.employeeShifts.shiftDate)))
                .leftJoin(schema_2.companyLocations, (0, drizzle_orm_1.eq)(schema_2.companyLocations.id, schema_1.shifts.locationId))
                .where((0, drizzle_orm_1.and)(...conditions))
                .groupBy(schema_1.employeeShifts.employeeId, schema_2.employees.employeeNumber, schema_2.employees.firstName, schema_2.employees.lastName, schema_1.shifts.name, schema_1.shifts.startTime, schema_1.shifts.endTime, schema_2.companyLocations.name)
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
};
exports.ReportService = ReportService;
exports.ReportService = ReportService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(drizzle_module_1.DRIZZLE)),
    __metadata("design:paramtypes", [Object, attendance_settings_service_1.AttendanceSettingsService,
        employee_shifts_service_1.EmployeeShiftsService,
        employees_service_1.EmployeesService,
        leave_request_service_1.LeaveRequestService,
        department_service_1.DepartmentService])
], ReportService);
//# sourceMappingURL=report.service.js.map