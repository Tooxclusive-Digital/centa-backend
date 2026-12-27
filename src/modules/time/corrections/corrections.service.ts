import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';
import { addDays } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';

import { ApprovalRoutingService } from 'src/common/approvals/approval-routing.service';
import { CacheService } from 'src/common/cache/cache.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import { WorkingHoursService } from '../clock-in-out/working-hours.service';
import { attendanceAdjustments } from '../schema/attendance-adjustments.schema';
import { attendanceCorrections } from '../schema/attendance-corrections.schema';
import { attendanceRecords } from '../schema/attendance-records.schema';
import { AttendanceSettingsService } from '../settings/attendance-settings.service';
import type { CreateCorrectionDto } from './dto/create-correction.dto';

@Injectable()
export class AttendanceCorrectionsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly routing: ApprovalRoutingService,
    private readonly attendanceSettings: AttendanceSettingsService,
    private readonly cache: CacheService,
    private readonly audit: AuditService,
    private readonly hours: WorkingHoursService,
  ) {}

  async create(user: User, dto: CreateCorrectionDto) {
    const employeeId = await this.scope.employeeIdOf(user);
    if (!employeeId) {
      throw new BadRequestException('No employee record for this login.');
    }
    if (!dto.clockIn && !dto.clockOut) {
      throw new BadRequestException('Give a clock-in or clock-out time.');
    }
    let clockIn = dto.clockIn ? new Date(dto.clockIn) : null;
    let clockOut = dto.clockOut ? new Date(dto.clockOut) : null;

    const workDate = dto.workDate.slice(0, 10);
    const tz = await this.attendanceSettings.getCompanyTimeZone(user.companyId);
    if (workDate > formatInTimeZone(new Date(), tz, 'yyyy-MM-dd')) {
      throw new BadRequestException('That day hasn’t happened yet.');
    }

    const [pending] = await this.db
      .select({ id: attendanceCorrections.id })
      .from(attendanceCorrections)
      .where(
        and(
          eq(attendanceCorrections.employeeId, employeeId),
          eq(attendanceCorrections.workDate, workDate),
          eq(attendanceCorrections.status, 'pending'),
        ),
      )
      .limit(1)
      .execute();
    if (pending) {
      throw new BadRequestException(
        'You already have a request waiting for that day.',
      );
    }

    const record = await this.hours.recordOn(
      employeeId,
      user.companyId,
      workDate,
      tz,
    );

    // The form asks for times on one day. On a shift that runs past
    // midnight, an early one is the morning after.
    const due = await this.hours.hoursOn(
      employeeId,
      user.companyId,
      workDate,
      tz,
    );
    if (due?.overnight) {
      if (clockIn && addDays(clockIn, 1) < due.end) {
        clockIn = addDays(clockIn, 1);
      }
      const startedAt = clockIn ?? record?.clockIn;
      if (clockOut && startedAt && clockOut <= startedAt) {
        clockOut = addDays(clockOut, 1);
      }
    }
    if (clockIn && clockOut && clockOut <= clockIn) {
      throw new BadRequestException('Clock-out must be after clock-in.');
    }
    if (!record && !clockIn) {
      throw new BadRequestException(
        'There’s no clock-in that day, so give the time you started.',
      );
    }

    const [created] = await this.db
      .insert(attendanceCorrections)
      .values({
        companyId: user.companyId,
        employeeId,
        workDate,
        attendanceRecordId: record?.id ?? null,
        requestedClockIn: clockIn,
        requestedClockOut: clockOut,
        reason: dto.reason.trim(),
      })
      .returning()
      .execute();

    await this.audit.logAction({
      action: 'create',
      entity: 'attendance_correction',
      entityId: created.id,
      userId: user.id,
      details: `Requested a timesheet correction for ${workDate}`,
    });
    return created;
  }

  async mine(user: User) {
    const employeeId = await this.scope.employeeIdOf(user);
    if (!employeeId) return [];
    return this.db
      .select()
      .from(attendanceCorrections)
      .where(eq(attendanceCorrections.employeeId, employeeId))
      .orderBy(desc(attendanceCorrections.createdAt))
      .limit(30)
      .execute();
  }

  /** Called from the inbox. Approving rewrites the attendance record. */
  async decide(
    user: User,
    id: string,
    approve: boolean,
    note: string | undefined,
  ) {
    const [request] = await this.db
      .select()
      .from(attendanceCorrections)
      .where(
        and(
          eq(attendanceCorrections.id, id),
          eq(attendanceCorrections.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!request) throw new NotFoundException('Request not found.');
    if (request.status !== 'pending') {
      throw new BadRequestException('This has already been decided.');
    }

    const approver = await this.scope.lineManagerUserId(
      user.companyId,
      request.employeeId,
    );
    const acting = await this.routing.canActFor(
      user,
      approver,
      request.createdAt,
    );
    if (!acting && !this.scope.seesEveryone(user, 'attendance')) {
      throw new ForbiddenException('Only their line manager can decide this.');
    }

    const tz = await this.attendanceSettings.getCompanyTimeZone(user.companyId);
    // Last night's shift, started after midnight, still counts on its day.
    const workDateFor = (clockIn: Date) =>
      formatInTimeZone(clockIn, tz, 'yyyy-MM-dd') === request.workDate
        ? null
        : request.workDate;

    await this.db.transaction(async (tx) => {
      if (approve) {
        let record = request.attendanceRecordId
          ? (
              await tx
                .select()
                .from(attendanceRecords)
                .where(eq(attendanceRecords.id, request.attendanceRecordId))
                .limit(1)
            )[0]
          : undefined;

        if (!record) {
          if (!request.requestedClockIn) {
            throw new BadRequestException(
              'That day’s record is gone, and this request has no clock-in time.',
            );
          }
          [record] = await tx
            .insert(attendanceRecords)
            .values({
              companyId: request.companyId,
              employeeId: request.employeeId,
              clockIn: request.requestedClockIn,
              clockOut: request.requestedClockOut,
              workDate: workDateFor(request.requestedClockIn),
            })
            .returning();
        }

        const clockIn = request.requestedClockIn ?? record.clockIn;
        const clockOut = request.requestedClockOut ?? record.clockOut;
        if (clockOut && clockOut <= clockIn) {
          throw new BadRequestException('Clock-out must be after clock-in.');
        }

        await tx.insert(attendanceAdjustments).values({
          attendanceRecordId: record.id,
          adjustedClockIn: request.requestedClockIn,
          adjustedClockOut: request.requestedClockOut,
          reason: request.reason,
          approvedBy: user.id,
        });
        await tx
          .update(attendanceRecords)
          .set({
            clockIn,
            clockOut,
            ...(request.requestedClockIn
              ? { workDate: workDateFor(request.requestedClockIn) }
              : {}),
            workDurationMinutes: clockOut
              ? Math.floor((clockOut.getTime() - clockIn.getTime()) / 60000)
              : null,
            updatedAt: new Date(),
          })
          .where(eq(attendanceRecords.id, record.id));
      }

      await tx
        .update(attendanceCorrections)
        .set({
          status: approve ? 'approved' : 'rejected',
          decidedBy: user.id,
          decidedAt: new Date(),
          decisionNote: note?.trim() || null,
        })
        .where(eq(attendanceCorrections.id, id));
    });

    await this.audit.logAction({
      action: 'update',
      entity: 'attendance_correction',
      entityId: id,
      userId: user.id,
      details: approve
        ? 'Approved a timesheet correction'
        : 'Rejected a timesheet correction',
    });
    await this.cache.bumpCompanyVersion(user.companyId);
    return { id, status: approve ? 'approved' : 'rejected' };
  }
}
