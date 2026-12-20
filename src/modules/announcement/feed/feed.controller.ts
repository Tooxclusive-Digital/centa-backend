import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  SetMetadata,
  UseGuards,
  Query,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { Permission } from 'src/modules/auth/permissions/permission-keys';

import { CompanyValuesService } from './company-values.service';
import { CultureReportService } from './culture-report.service';
import {
  CreateCompanyValueDto,
  CultureReportQueryDto,
  GiveShoutoutDto,
  UpdateCompanyValueDto,
  UpdateFeedSettingsDto,
  UpdateMyFeedDto,
} from './dto/feed.dto';
import { FeedSettingsService } from './feed-settings.service';
import { ShoutoutsService } from './shoutouts.service';

/**
 * Running the company's feed: its switches and values. Both keys together
 * are HR, admins and super admins; managers can post announcements but not
 * change these, and recruiters can edit company details but not the feed.
 */
const RUNS_THE_FEED = [Permission.AnnouncementsManage, 'company.manage'];

/**
 * The company feed beyond HR's own posts: celebrations, shoutouts and
 * company values. The posts themselves are listed by GET /announcement.
 */
@Controller('feed')
export class FeedController extends BaseController {
  constructor(
    private readonly settings: FeedSettingsService,
    private readonly values: CompanyValuesService,
    private readonly shoutouts: ShoutoutsService,
    private readonly culture: CultureReportService,
  ) {
    super();
  }

  /** Which automatic posts are on, and whether people can give shoutouts. */
  @Get('settings')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', [Permission.AnnouncementsRead])
  getSettings(@CurrentUser() user: User) {
    return this.settings.get(user.companyId);
  }

  @Patch('settings')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', RUNS_THE_FEED)
  updateSettings(
    @Body() dto: UpdateFeedSettingsDto,
    @CurrentUser() user: User,
  ) {
    return this.settings.update(user.companyId, dto);
  }

  /** Your own choices, such as keeping your birthday private. */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', [Permission.AnnouncementsRead])
  getMine(@CurrentUser() user: User) {
    return this.settings.mine(user);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', [Permission.AnnouncementsRead])
  updateMine(@Body() dto: UpdateMyFeedDto, @CurrentUser() user: User) {
    return this.settings.updateMine(user, dto);
  }

  @Get('values')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', [Permission.AnnouncementsRead])
  listValues(@CurrentUser() user: User) {
    return this.values.list(user.companyId);
  }

  @Post('values')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', RUNS_THE_FEED)
  createValue(@Body() dto: CreateCompanyValueDto, @CurrentUser() user: User) {
    return this.values.create(dto, user);
  }

  @Patch('values/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', RUNS_THE_FEED)
  updateValue(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCompanyValueDto,
    @CurrentUser() user: User,
  ) {
    return this.values.update(id, dto, user);
  }

  @Delete('values/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', RUNS_THE_FEED)
  archiveValue(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.values.archive(id, user);
  }

  @Post('shoutouts')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', [Permission.AnnouncementsShoutout])
  giveShoutout(@Body() dto: GiveShoutoutDto, @CurrentUser() user: User) {
    return this.shoutouts.give(dto, user);
  }

  /** The giver takes it back, or someone who manages announcements removes it. */
  @Delete('shoutouts/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('anyPermissions', [
    Permission.AnnouncementsShoutout,
    Permission.AnnouncementsManage,
  ])
  removeShoutout(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
  ) {
    return this.shoutouts.remove(id, user);
  }

  /** For a profile: how often they've been thanked, and for what. */
  @Get('shoutouts/employee/:employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', [Permission.AnnouncementsRead])
  shoutoutsFor(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @CurrentUser() user: User,
  ) {
    return this.shoutouts.receivedBy(employeeId, user);
  }

  /** Shoutouts by value and by team, for whoever runs the feed. */
  @Get('reports/shoutouts')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', RUNS_THE_FEED)
  shoutoutsReport(
    @CurrentUser() user: User,
    @Query() q: CultureReportQueryDto,
  ) {
    return this.culture.shoutouts(user.companyId, q);
  }
}
