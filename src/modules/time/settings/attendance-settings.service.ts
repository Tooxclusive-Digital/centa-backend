import { Inject, Injectable } from '@nestjs/common';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { and, desc, eq, isNotNull } from 'drizzle-orm';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { companyLocations, employees } from 'src/drizzle/schema';

@Injectable()
export class AttendanceSettingsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly companySettingsService: CompanySettingsService,
  ) {}

  /**
   * The company's timezone: its primary location's, else any location's that
   * has one, else the server default. Invalid values fall through too.
   */
  async getCompanyTimeZone(companyId: string): Promise<string> {
    const [location] = await this.db
      .select({ timeZone: companyLocations.timeZone })
      .from(companyLocations)
      .where(
        and(
          eq(companyLocations.companyId, companyId),
          isNotNull(companyLocations.timeZone),
        ),
      )
      .orderBy(desc(companyLocations.isPrimary))
      .limit(1)
      .execute();

    return (
      this.validTimeZone(location?.timeZone) ??
      process.env.DEFAULT_TZ ??
      'Africa/Lagos'
    );
  }

  /** The employee's location timezone, else the company's. */
  async getEmployeeTimeZone(
    employeeId: string,
    companyId: string,
  ): Promise<string> {
    const [row] = await this.db
      .select({ timeZone: companyLocations.timeZone })
      .from(employees)
      .innerJoin(
        companyLocations,
        eq(employees.locationId, companyLocations.id),
      )
      .where(
        and(eq(employees.id, employeeId), eq(employees.companyId, companyId)),
      )
      .limit(1)
      .execute();

    return (
      this.validTimeZone(row?.timeZone) ??
      (await this.getCompanyTimeZone(companyId))
    );
  }

  /** Employees whose location has its own valid timezone. Others use the company's. */
  async getEmployeeTimeZones(companyId: string): Promise<Map<string, string>> {
    const rows = await this.db
      .select({ employeeId: employees.id, timeZone: companyLocations.timeZone })
      .from(employees)
      .innerJoin(
        companyLocations,
        eq(employees.locationId, companyLocations.id),
      )
      .where(
        and(
          eq(employees.companyId, companyId),
          isNotNull(companyLocations.timeZone),
        ),
      )
      .execute();

    const zones = new Map<string, string>();
    for (const row of rows) {
      const zone = this.validTimeZone(row.timeZone);
      if (zone) zones.set(row.employeeId, zone);
    }
    return zones;
  }

  private validTimeZone(timeZone?: string | null): string | null {
    if (!timeZone) return null;
    try {
      new Intl.DateTimeFormat('en-US', { timeZone });
      return timeZone;
    } catch {
      return null;
    }
  }

  private tags(companyId: string) {
    return [
      `company:${companyId}:settings`,
      `company:${companyId}:settings:group:attendance`,
    ];
  }

  /**
   * Get all attendance.* settings as a flat object (prefix stripped).
   * Cached under company:{id}:v{ver}:attendance:all
   */
  async getAllAttendanceSettings(
    companyId: string,
  ): Promise<Record<string, any>> {
    const settings =
      await this.companySettingsService.getAllSettings(companyId);
    const attendanceSettings: Record<string, any> = {};
    for (const setting of settings) {
      if (setting.key.startsWith('attendance.')) {
        const strippedKey = setting.key.replace('attendance.', '');
        attendanceSettings[strippedKey] = setting.value;
      }
    }
    return attendanceSettings;
  }

  /**
   * Structured attendance configuration.
   * Cached under company:{id}:v{ver}:attendance:config
   */
  async getAttendanceSettings(companyId: string) {
    const keys = [
      'attendance.use_shifts',
      'attendance.default_start_time',
      'attendance.default_end_time',
      'attendance.default_working_days',
      'attendance.late_tolerance_minutes',
      'attendance.early_clock_in_window_minutes',
      'attendance.block_on_holiday',
      'attendance.allow_overtime',
      'attendance.overtime_rate',
      'attendance.allow_half_day',
      'attendance.half_day_duration',
    ];

    const rows = await this.companySettingsService.fetchSettings(
      companyId,
      keys,
    );

    return {
      useShifts: Boolean(rows['attendance.use_shifts']),
      defaultStartTime: rows['attendance.default_start_time'] ?? '09:00',
      defaultEndTime: rows['attendance.default_end_time'] ?? '17:00',
      defaultWorkingDays: Number(rows['attendance.default_working_days']) || 5,
      lateToleranceMinutes:
        Number(rows['attendance.late_tolerance_minutes']) || 10,
      earlyClockInWindowMinutes:
        Number(rows['attendance.early_clock_in_window_minutes']) || 15,
      blockOnHoliday: Boolean(rows['attendance.block_on_holiday']),
      allowOvertime: Boolean(rows['attendance.allow_overtime']),
      overtimeRate: Number(rows['attendance.overtime_rate']) || 1.5,
      allowHalfDay: Boolean(rows['attendance.allow_half_day']),
      halfDayDuration: Number(rows['attendance.half_day_duration']) || 4,
    };
  }

  /**
   * Update a single attendance.* setting.
   * Version bump happens in CompanySettingsService.setSetting -> cached reads auto-invalidate.
   */
  async updateAttendanceSetting(
    companyId: string,
    key: string,
    value: any,
  ): Promise<void> {
    const settingKey = `attendance.${key}`;
    await this.companySettingsService.setSetting(companyId, settingKey, value);
  }
}
