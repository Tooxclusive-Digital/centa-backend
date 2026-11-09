import { Controller, Get, Param, UseGuards, SetMetadata } from '@nestjs/common';
import { LeaveBalanceService } from './leave-balance.service';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { LeaveAccrualCronService } from './leave-accrual.cron';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';

@Controller('leave-balance')
export class LeaveBalanceController extends BaseController {
  constructor(
    private readonly leaveBalanceService: LeaveBalanceService,
    private readonly leaveAccrualCronService: LeaveAccrualCronService,
    private readonly scope: TeamScopeService,
  ) {
    super();
  }

  @Get('accrual')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.balance.accrual'])
  async handleMonthlyLeaveAccruals() {
    await this.leaveAccrualCronService.handleMonthlyLeaveAccruals();
    return { message: 'Leave accruals processed successfully' };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.balance.read'])
  findAll(@CurrentUser() user: User) {
    return this.leaveBalanceService.findAll(user.companyId);
  }

  @Get('employee/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.balance.read'])
  async findEmployeeLeaveBalance(
    @CurrentUser() user: User,
    @Param('id') employeeId: string,
  ) {
    await this.scope.assertCanSee(user, 'leave', employeeId);
    return this.leaveBalanceService.findByEmployeeId(employeeId);
  }
}
