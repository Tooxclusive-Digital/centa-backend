import type { db } from 'src/drizzle/types/drizzle';
import { EmployeeShiftsService } from '../employee-shifts/employee-shifts.service';
import { AttendanceSettingsService } from '../settings/attendance-settings.service';
import { EmployeesService } from 'src/modules/core/employees/employees.service';
import { LeaveRequestService } from 'src/modules/leave/request/leave-request.service';
import { DepartmentService } from 'src/modules/core/department/department.service';
type DailyStatus = 'absent' | 'present' | 'late' | 'weekend' | 'holiday' | 'on_leave';
export declare class ReportService {
    private readonly db;
    private readonly attendanceSettingsService;
    private readonly employeeShiftsService;
    private readonly employeesService;
    private readonly leaveRequestService;
    private readonly departmentsService;
    constructor(db: db, attendanceSettingsService: AttendanceSettingsService, employeeShiftsService: EmployeeShiftsService, employeesService: EmployeesService, leaveRequestService: LeaveRequestService, departmentsService: DepartmentService);
    private companyTz;
    loadHolidayKeys(companyId: string, fromKey: string, toKey: string): Promise<Set<string>>;
    loadApprovedLeaveDays(companyId: string): Promise<Map<string, Set<string>>>;
    private lateBoundaryFor;
    getDailyAttendanceSummary(companyId: string): Promise<{
        details: {
            date: string;
            totalEmployees: number;
            present: number;
            late: number;
            absent: number;
            attendanceRate: string;
            averageCheckInTime: Date | null;
        };
        summaryList: {
            employeeId: string;
            employeeNumber: string;
            name: string;
            department: any;
            checkInTime: string | null;
            checkOutTime: string | null;
            status: DailyStatus;
            totalWorkedMinutes: number | null;
        }[];
        metrics: {
            attendanceChangePercent: number | null;
            lateChangePercent: number | null;
            averageCheckInTimeChange: {
                today: Date | null;
                yesterday: Date | null;
            };
        };
        dashboard: {
            sevenDayTrend: number[];
            wtdAttendanceRate: string;
            overtimeThisMonth: string;
            topLateArrivals: string[];
            departmentRates: {
                department: string;
                rate: string;
            }[];
            rolling30DayAbsenteeismRate: string;
        };
    }>;
    getDailySummaryList(companyId: string, date: string): Promise<{
        employeeId: string;
        employeeNumber: string;
        name: string;
        department: any;
        checkInTime: string | null;
        checkOutTime: string | null;
        status: DailyStatus;
        totalWorkedMinutes: number | null;
    }[]>;
    getMonthlyAttendanceSummary(companyId: string, yearMonth: string): Promise<{
        employeeUuid: string;
        employeeId: string;
        name: string;
        present: number;
        late: number;
        absent: number;
        onLeave: number;
        holidays: number;
        penalties: number;
    }[]>;
    getLast6MonthsAttendanceSummary(companyId: string): Promise<{
        month: string;
        present: number;
        absent: number;
        late: number;
    }[]>;
    getLateArrivalsReport(companyId: string, yearMonth: string): Promise<({
        employeeId: string;
        employeeNumber: any;
        name: any;
        clockIn: Date;
    } | {
        employeeId: string;
        employeeNumber: any;
        name: any;
        clockIn: Date;
    })[]>;
    getOvertimeReport(companyId: string, yearMonth: string): Promise<{
        employeeId: string;
        clockIn: Date;
        overtimeMinutes: number | null;
    }[]>;
    getAbsenteeismReport(companyId: string, startDate: string, endDate: string): Promise<{
        employeeId: string;
        name: string;
        date: string;
    }[]>;
    getDepartmentAttendanceSummary(companyId: string, yearMonth: string): Promise<Record<string, {
        present: number;
        absent: number;
        total: number;
    }>>;
    getCombinedAttendanceReports(companyId: string, yearMonth?: string, startDate?: string, endDate?: string): Promise<{
        dailySummary: {
            details: {
                date: string;
                totalEmployees: number;
                present: number;
                late: number;
                absent: number;
                attendanceRate: string;
                averageCheckInTime: Date | null;
            };
            summaryList: {
                employeeId: string;
                employeeNumber: string;
                name: string;
                department: any;
                checkInTime: string | null;
                checkOutTime: string | null;
                status: DailyStatus;
                totalWorkedMinutes: number | null;
            }[];
            metrics: {
                attendanceChangePercent: number | null;
                lateChangePercent: number | null;
                averageCheckInTimeChange: {
                    today: Date | null;
                    yesterday: Date | null;
                };
            };
            dashboard: {
                sevenDayTrend: number[];
                wtdAttendanceRate: string;
                overtimeThisMonth: string;
                topLateArrivals: string[];
                departmentRates: {
                    department: string;
                    rate: string;
                }[];
                rolling30DayAbsenteeismRate: string;
            };
        };
        monthlySummary: {
            employeeUuid: string;
            employeeId: string;
            name: string;
            present: number;
            late: number;
            absent: number;
            onLeave: number;
            holidays: number;
            penalties: number;
        }[];
        lateArrivals: ({
            employeeId: string;
            employeeNumber: any;
            name: any;
            clockIn: Date;
        } | {
            employeeId: string;
            employeeNumber: any;
            name: any;
            clockIn: Date;
        })[];
        overtime: {
            employeeId: string;
            clockIn: Date;
            overtimeMinutes: number | null;
        }[];
        absenteeism: {
            employeeId: string;
            name: string;
            date: string;
        }[];
        departmentSummary: Record<string, {
            present: number;
            absent: number;
            total: number;
        }>;
    }>;
    getShiftDashboardSummaryByMonth(companyId: string, yearMonth: string, filters?: {
        locationId?: string;
        departmentId?: string;
    }): Promise<{
        yearMonth: string;
        filters: {
            locationId?: string;
            departmentId?: string;
        } | undefined;
        monthlySummary: {
            yearMonth: any;
            totalShifts: any;
            uniqueEmployees: any;
            uniqueShiftTypes: any;
        } | {
            yearMonth: any;
            totalShifts: any;
            uniqueEmployees: any;
            uniqueShiftTypes: any;
        };
        detailedBreakdown: ({
            yearMonth: string;
            daysExpected: number;
            employeeId: string;
            employeeName: any;
            shiftName: string | null;
            locationName: string | null;
            startTime: string | null;
            endTime: string | null;
            daysScheduled: any;
            daysPresent: any;
        } | {
            yearMonth: string;
            daysExpected: number;
            employeeId: string;
            employeeName: any;
            shiftName: string | null;
            locationName: string | null;
            startTime: string | null;
            endTime: string | null;
            daysScheduled: any;
            daysPresent: any;
        })[];
    }>;
    getShiftDetailedDailyReport(companyId: string, yearMonth: string, filters?: {
        locationId?: string;
        departmentId?: string;
    }): Promise<{
        employeeNumber: any;
        employeeName: any;
        date: string;
        shiftName: string;
        locationName: string;
        expectedStart: string;
        expectedEnd: string;
        clockIn: string | null;
        clockOut: string | null;
        status: string;
        latenessMinutes: number;
        hoursWorked: string | null;
    }[]>;
    getShiftDashboardSummaryByMonthForDL(companyId: string, yearMonth: string, filters?: {
        locationId?: string;
        departmentId?: string;
    }): Promise<{
        yearMonth: string;
        filters: {
            locationId?: string;
            departmentId?: string;
        } | undefined;
        monthlySummary: {
            yearMonth: any;
            totalAssignedShiftDays: any;
            uniqueEmployees: any;
            uniqueShiftTypes: any;
            expectedWorkDays: any;
            presentDays: any;
            lateDays: any;
            absentDays: any;
        } | {
            yearMonth: any;
            totalAssignedShiftDays: any;
            uniqueEmployees: any;
            uniqueShiftTypes: any;
            expectedWorkDays: any;
            presentDays: any;
            lateDays: any;
            absentDays: any;
        };
        detailedBreakdown: ({
            yearMonth: string;
            employeeId: string;
            employeeName: any;
            employeeNumber: any;
            shiftName: string | null;
            locationName: string | null;
            startTime: string | null;
            endTime: string | null;
            expectedWorkDays: any;
            presentDays: any;
            lateDays: any;
            absentDays: any;
        } | {
            yearMonth: string;
            employeeId: string;
            employeeName: any;
            employeeNumber: any;
            shiftName: string | null;
            locationName: string | null;
            startTime: string | null;
            endTime: string | null;
            expectedWorkDays: any;
            presentDays: any;
            lateDays: any;
            absentDays: any;
        })[];
    }>;
}
export {};
