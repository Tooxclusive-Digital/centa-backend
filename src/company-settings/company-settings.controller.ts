import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { CompanySettingsService } from './company-settings.service';
import { Get } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import type { User } from 'src/common/types/user.type';
import { BaseController } from 'src/common/interceptor/base.controller';
import { TaskStatus } from './constants/constants';

/** Company-wide posts are HR's: line managers only hold the first of these. */
const RUNS_THE_FEED = ['announcements.manage', 'company.manage'];

/** Whoever sets the company up, or its payroll. */
const SETS_UP = ['company.manage', 'payroll_settings.manage'];

/** Settings › Team and security, unless a route says otherwise. */
@Controller('company-settings')
@UseGuards(JwtAuthGuard)
@SetMetadata('permissions', ['permissions.manage'])
export class CompanySettingsController extends BaseController {
  constructor(private readonly companySettingsService: CompanySettingsService) {
    super();
  }

  // Closed: a one-off backfill across every company, with no login check.
  // @Post('backfill-onboarding')
  // async backfillOnboarding() {
  //   return this.companySettingsService.backfillOnboardingModulesForAllCompanies();
  // }

  @Get('default-manager')
  async getDefaultManager(@CurrentUser() user: User) {
    return this.companySettingsService.getDefaultManager(user.companyId);
  }

  @Patch('default-manager')
  async updateDefaultManager(
    @CurrentUser() user: User,
    @Body() body: { value: string },
  ) {
    return this.companySettingsService.setSetting(
      user.companyId,
      'default_manager_id',
      body.value,
    );
  }

  @Get('two-factor-auth')
  async getTwoFactorAuthSetting(@CurrentUser() user: User) {
    return this.companySettingsService.getTwoFactorAuthSetting(user.companyId);
  }

  @Patch('two-factor-auth')
  async updateTwoFactorAuthSetting(
    @CurrentUser() user: User,
    @Body() body: { value: boolean },
  ) {
    return this.companySettingsService.setSetting(
      user.companyId,
      'two_factor_auth',
      body.value,
    );
  }

  @Get('birthday-announcements')
  @SetMetadata('permissions', RUNS_THE_FEED)
  async getBirthdayAnnouncements(@CurrentUser() user: User) {
    const value = await this.companySettingsService.getSettingsOrDefaults(
      user.companyId,
      'announcements.birthday_enabled',
      false,
    );
    return { enabled: value === true || value === 'true' };
  }

  @Patch('birthday-announcements')
  @SetMetadata('permissions', RUNS_THE_FEED)
  async updateBirthdayAnnouncements(
    @CurrentUser() user: User,
    @Body() body: { enabled: boolean },
  ) {
    await this.companySettingsService.setSetting(
      user.companyId,
      'announcements.birthday_enabled',
      !!body.enabled,
    );
    return { enabled: !!body.enabled };
  }

  @Get('onboarding')
  @SetMetadata('anyPermissions', SETS_UP)
  async getOnboardingStep(@CurrentUser() user: User) {
    return this.companySettingsService.getOnboardingVisibility(user.companyId);
  }

  @Get('onboarding-progress/:module')
  @SetMetadata('anyPermissions', SETS_UP)
  async getOnboardingProgress(
    @CurrentUser() user: User,
    @Param('module') module: string,
  ) {
    return this.companySettingsService.getOnboardingModule(
      user.companyId,
      module as 'payroll' | 'company' | 'employees',
    );
  }

  @Post('onboarding-progress')
  @SetMetadata('anyPermissions', SETS_UP)
  async updateOnboardingProgress(
    @CurrentUser() user: User,
    @Body() body: { module: string; task: string; status: TaskStatus },
  ) {
    return this.companySettingsService.setOnboardingTask(
      user.companyId,
      body.module as 'payroll' | 'company' | 'employees',
      body.task,
      body.status,
    );
  }
}
