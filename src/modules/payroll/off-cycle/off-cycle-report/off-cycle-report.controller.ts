import {
  Controller,
  Get,
  Param,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { OffCycleReportService } from './off-cycle-report.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { BaseController } from 'src/common/interceptor/base.controller';

@Controller('off-cycle-report')
@UseGuards(JwtAuthGuard)
@SetMetadata('permissions', ['payroll.reports.read'])
export class OffCycleReportController extends BaseController {
  constructor(private readonly offCycleReportService: OffCycleReportService) {
    super();
  }

  @Get('')
  async getOffCycleSummary(
    @CurrentUser() user: User,
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
  ) {
    return this.offCycleReportService.getOffCycleSummary(
      user.companyId,
      fromDate,
      toDate,
    );
  }

  @Get('vs-regular')
  async getOffCycleVsRegular(
    @CurrentUser() user: User,
    @Query('month') month: string,
  ) {
    return this.offCycleReportService.getOffCycleVsRegular(
      user.companyId,
      month,
    );
  }

  @Get('employee/:employeeId')
  async getOffCycleByEmployee(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    return this.offCycleReportService.getOffCycleByEmployee(
      user.companyId,
      employeeId,
    );
  }

  @Get('type-breakdown')
  async getOffCycleTypeBreakdown(
    @CurrentUser() user: User,
    @Query('month') month: string,
  ) {
    return this.offCycleReportService.getOffCycleTypeBreakdown(
      user.companyId,
      month,
    );
  }

  @Get('employee/:employeeId/type-breakdown')
  async getOffCycleTaxImpact(
    @CurrentUser() user: User,
    @Query('month') month: string,
  ) {
    return this.offCycleReportService.getOffCycleTaxImpact(
      user.companyId,
      month,
    );
  }

  @Get('dashboard')
  async getOffCycleDashboard(
    @CurrentUser() user: User,
    @Query('month') month?: string,
    @Query('fromDate') fromDate?: string,
    @Query('toDate') toDate?: string,
    @Query('employeeId') employeeId?: string,
  ) {
    return this.offCycleReportService.getOffCycleDashboard(user.companyId, {
      month,
      fromDate,
      toDate,
      employeeId,
    });
  }

  /** The runs listed on the off-cycle payroll page. */
  @Get('off-payroll-summary')
  @SetMetadata('permissions', ['payroll.off_cycle.read'])
  async getOffCyclePayrollSummary(@CurrentUser() user: User) {
    return this.offCycleReportService.getOffCyclePayrollSummary(user.companyId);
  }
}
