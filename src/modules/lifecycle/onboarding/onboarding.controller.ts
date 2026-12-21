import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';
import { EmployeeOnboardingInputDto } from './dto/employee-onboarding-input.dto';

/** The guard reads each route's permissions, never the controller's. */
const HrOnly = () => SetMetadata('permissions', ['employees.manage']);

/** New joiners reach their own onboarding; HR reaches anyone's in the company. */
const OWN_OR_HR = { self: 'employees.read_self', any: 'employees.manage' };

@Controller('onboarding')
@UseGuards(JwtAuthGuard)
export class OnboardingController extends BaseController {
  constructor(
    private readonly onboardingService: OnboardingService,
    private readonly permissionsService: PermissionsService,
  ) {
    super();
  }

  @Get('employees')
  @HrOnly()
  getEmployeesInOnboarding(@CurrentUser() user: User) {
    return this.onboardingService.getEmployeesInOnboarding(user.companyId);
  }

  @Post('employee')
  async createEmployeeOnboarding(
    @CurrentUser() user: User,
    @Body() dto: EmployeeOnboardingInputDto,
  ) {
    await this.permissionsService.assertEmployeeAccess(
      user,
      dto.employeeId,
      OWN_OR_HR,
    );
    return this.onboardingService.saveEmployeeOnboardingData(
      dto.employeeId,
      dto,
    );
  }

  @Get('employees-onboarding/:employeeId')
  async getEmployeeOnboardingDetail(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    await this.permissionsService.assertEmployeeAccess(
      user,
      employeeId,
      OWN_OR_HR,
    );
    return this.onboardingService.getEmployeeOnboardingDetail(
      user.companyId,
      employeeId,
    );
  }

  /** HR ticks tasks off. The joiner's own are ticked by what they submit. */
  @Patch('employee-checklist/:employeeId')
  @HrOnly()
  async updateEmployeeChecklist(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
    @Body('checklistId') checklistId: string,
    @Body('status') status: 'pending' | 'completed',
  ) {
    await this.permissionsService.assertEmployeeAccess(user, employeeId, {
      self: 'employees.manage',
      any: 'employees.manage',
    });
    return this.onboardingService.updateChecklistStatus(
      employeeId,
      checklistId,
      status,
    );
  }
}
