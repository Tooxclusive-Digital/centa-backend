import {
  Controller,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  SetMetadata,
  Ip,
  Get,
  Query,
  Patch,
  Put,
} from '@nestjs/common';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { EmployeeShiftsService } from './employee-shifts.service';
import { CreateEmployeeShiftDto } from './dto/create-employee-shift.dto';
import { BulkCreateEmployeeShiftDto } from './dto/bulk-assign-employee-shifts.dto';
import { SetWorkingDaysDto } from './dto/set-working-days.dto';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';

@Controller('employee-shifts')
export class EmployeeShiftsController extends BaseController {
  constructor(
    private readonly employeeShiftsService: EmployeeShiftsService,
    private readonly scope: TeamScopeService,
  ) {
    super();
  }

  @Post(':employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.assign'])
  async create(
    @Param('employeeId') employeeId: string,
    @Body() dto: CreateEmployeeShiftDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.scope.assertCanSee(user, 'attendance', employeeId);
    return this.employeeShiftsService.assignShift(employeeId, dto, user, ip);
  }

  /** Sets the days someone works, on one shift, for one or more weeks. */
  @Put(':employeeId/working-days')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.assign'])
  async setWorkingDays(
    @Param('employeeId') employeeId: string,
    @Body() dto: SetWorkingDaysDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.scope.assertCanSee(user, 'attendance', employeeId);
    return this.employeeShiftsService.setWorkingDays(employeeId, dto, user, ip);
  }

  @Patch(':assignmentId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.assign'])
  async update(
    @Param('assignmentId') assignmentId: string,
    @Body() dto: CreateEmployeeShiftDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.assertOwnsAssignment(user, assignmentId);
    return this.employeeShiftsService.updateShift(assignmentId, dto, user, ip);
  }
  @Get('events/calendar')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.read'])
  async getCalendarEvents(
    @CurrentUser() user: User,
    @Query('start') start: string,
    @Query('end') end: string,
  ) {
    const days = await this.employeeShiftsService.getCalendarEvents(
      user.companyId,
      start,
      end,
    );
    const visible = await this.scope.visibleEmployeeIds(user, 'attendance');
    if (!visible) return days;
    return Object.fromEntries(
      Object.entries(days).map(([day, events]) => [
        day,
        events.filter((event) => visible.has(event.employeeId)),
      ]),
    );
  }

  @Post('bulk')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.assign'])
  async bulkCreate(
    @Body() dto: BulkCreateEmployeeShiftDto[],
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.assertAllVisible(
      user,
      dto.map((row) => row.employeeId),
    );
    return this.employeeShiftsService.bulkAssignMany(
      user.companyId,
      dto,
      user,
      ip,
    );
  }

  @Get('search')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.assign'])
  async listAllPaginated(
    @CurrentUser() user: User,
    @Param('companyId') companyId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('search') search?: string,
    @Query('shiftId') shiftId?: string,
  ) {
    return this.employeeShiftsService.listAllPaginated(user.companyId, {
      page: Number(page),
      limit: Number(limit),
      search,
      shiftId,
    });
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.manage'])
  async getAll(@CurrentUser() user: User) {
    return this.employeeShiftsService.listAll(user.companyId);
  }

  @Get(':assignmentId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.manage'])
  async getShiftAssignment(
    @Param('assignmentId') assignmentId: string,
    @CurrentUser() user: User,
  ) {
    return this.employeeShiftsService.getOne(user.companyId, assignmentId);
  }

  @Get('employee/:employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.read'])
  async getEmployeeShifts(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.scope.assertCanSee(user, 'attendance', employeeId);
    return this.employeeShiftsService.listByEmployee(
      user.companyId,
      employeeId,
    );
  }

  @Get('shift/:shiftId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.read'])
  async getShiftEmployees(
    @Param('shiftId') shiftId: string,
    @CurrentUser() user: User,
  ) {
    const rows = await this.employeeShiftsService.listByShift(
      user.companyId,
      shiftId,
    );
    return this.scope.filter(user, 'attendance', rows, (row) => row.employeeId);
  }

  @Post('bulk-remove')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.assign'])
  async bulkRemove(
    @Body() employeeIds: string[],
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.assertAllVisible(user, employeeIds);
    return this.employeeShiftsService.bulkRemoveAssignments(
      employeeIds,
      user,
      ip,
    );
  }

  @Delete(':assignmentId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employee_shifts.assign'])
  async removeOne(
    @Param('assignmentId') assignmentId: string,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.assertOwnsAssignment(user, assignmentId);
    return this.employeeShiftsService.removeAssignment(assignmentId, user, ip);
  }

  /** Managers change shifts for their own people only; HR for anyone. */
  private async assertAllVisible(user: User, employeeIds: string[]) {
    for (const id of new Set(employeeIds)) {
      await this.scope.assertCanSee(user, 'attendance', id);
    }
  }

  private async assertOwnsAssignment(user: User, assignmentId: string) {
    const assignment = await this.employeeShiftsService.getOne(
      user.companyId,
      assignmentId,
    );
    await this.scope.assertCanSee(user, 'attendance', assignment.employeeId);
  }
}
