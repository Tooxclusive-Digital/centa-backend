import {
  Controller,
  Get,
  UseGuards,
  SetMetadata,
  Ip,
  Query,
} from '@nestjs/common';
import { LeaveReportService } from './report.service';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { SearchLeaveReportsDto } from './dto/search-leave-report.dto';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';

@Controller('leave-reports')
export class ReportController extends BaseController {
  constructor(
    private readonly reportService: LeaveReportService,
    private readonly scope: TeamScopeService,
  ) {
    super();
  }

  @Get('leave-management')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.reports'])
  @SetMetadata('roles', ['admin', 'hr', 'super_admin'])
  async getLeaveManagement(@CurrentUser() user: User) {
    const data = await this.reportService.leaveManagement(user.companyId, 'NG');
    const [leaveRequests, leaveBalances] = await Promise.all([
      this.scope.filter(user, 'leave', data.leaveRequests, (r) => r.employeeId),
      this.scope.filter(user, 'leave', data.leaveBalances, (r) => r.employeeId),
    ]);
    return { ...data, leaveRequests, leaveBalances };
  }

  @Get('balances')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.reports'])
  async getLeaveBalances(@CurrentUser() user: User): Promise<any> {
    const rows = await this.reportService.listEmployeeLeaveBalances(
      user.companyId,
    );
    return this.scope.filter(user, 'leave', rows, (row) => row.employeeId);
  }

  @Get('requests')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.reports'])
  async getLeaveRequests(
    @CurrentUser() user: User,
    @Ip() ip: string,
    @Query('status') status?: 'pending' | 'approved' | 'rejected',
  ): Promise<any> {
    const rows = await this.reportService.listLeaveRequests(
      user.companyId,
      status,
    );
    return this.scope.filter(user, 'leave', rows, (row) => row.employeeId);
  }

  // Pending leave requests
  @Get('summary/pending')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.reports'])
  async getPendingLeaveRequests(@CurrentUser() user: User): Promise<any> {
    const rows = await this.reportService.pendingApprovalRequests(
      user.companyId,
    );
    return this.scope.filter(user, 'leave', rows, (row) => row.employeeId);
  }

  @Get('balance-report')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.reports'])
  async getLeaveBalanceReport(@CurrentUser() user: User) {
    const report = await this.reportService.generateLeaveBalanceReport(
      user.companyId,
    );
    return {
      ...report,
      leaveBalances: await this.scope.filter(
        user,
        'leave',
        report.leaveBalances,
        (row) => row.employeeId,
      ),
    };
  }

  @Get('utilization-report')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.reports'])
  async getLeaveUtilizationReport(
    @CurrentUser() user: User,
    @Query() dto: SearchLeaveReportsDto,
  ) {
    // Line managers get their own line's totals, HR the company's.
    return this.reportService.generateLeaveUtilizationReport(
      user.companyId,
      dto,
      await this.scope.visibleEmployeeIds(user, 'leave'),
    );
  }

  // /leave-reports/search?groupBy=leaveType
  // /leave-reports/search?groupBy=year
  //  /leave-reports/search?groupBy=month&year=2025

  @Get('gen-leave-balance-report')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['reports.attendance.download'])
  async generateLeaveBalanceReportToS3(
    @CurrentUser() user: User,
    @Query('leaveTypeName') leaveTypeName?: string,
    @Query('year') year?: number,
  ) {
    interface LeaveBalanceReportFilter {
      leaveTypeName?: string;
      year?: number;
    }

    const filters: LeaveBalanceReportFilter = {
      year: year ? parseInt(year.toString(), 10) : undefined,
      leaveTypeName: leaveTypeName || undefined,
    };

    const url = await this.reportService.generateLeaveBalanceReportToS3(
      user.companyId,
      filters,
    );
    return { url };
  }
}
