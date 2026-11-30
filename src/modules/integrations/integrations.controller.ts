import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Ip,
  Param,
  Patch,
  Post,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import {
  AvailabilityDto,
  ConnectQueryDto,
  IntegrationPreferencesDto,
} from './dto/integrations.dto';
import { IntegrationsService } from './integrations.service';

/**
 * Settings > Integrations (company, `integrations.*` permissions) and each
 * person's own connections (anyone signed in).
 */
@Controller('integrations')
@UseGuards(JwtAuthGuard)
export class IntegrationsController extends BaseController {
  constructor(private readonly integrations: IntegrationsService) {
    super();
  }

  // ------------------------------------------------------------- company

  @Get()
  @SetMetadata('permissions', ['integrations.read'])
  catalog(@CurrentUser() user: User) {
    return this.integrations.catalog(user);
  }

  @Patch('settings/:key')
  @SetMetadata('permissions', ['integrations.manage'])
  updateSettings(
    @CurrentUser() user: User,
    @Param('key') key: string,
    @Body() body: Record<string, unknown>,
    @Ip() ip: string,
  ) {
    return this.integrations.updateSettings(user, key, body ?? {}, ip);
  }

  @Get('slack/connect')
  @SetMetadata('permissions', ['integrations.manage'])
  slackConnect(@CurrentUser() user: User, @Query() query: ConnectQueryDto) {
    return this.integrations.slackConnectUrl(user, query.returnTo);
  }

  @Get('slack/channels')
  @SetMetadata('permissions', ['integrations.manage'])
  slackChannels(@CurrentUser() user: User) {
    return this.integrations.slackChannels(user);
  }

  @Post('slack/test')
  @SetMetadata('permissions', ['integrations.manage'])
  slackTest(@CurrentUser() user: User) {
    return this.integrations.slackTest(user);
  }

  @Delete('slack')
  @SetMetadata('permissions', ['integrations.manage'])
  disconnectSlack(@CurrentUser() user: User, @Ip() ip: string) {
    return this.integrations.disconnectSlack(user, ip);
  }

  @Post('google-workspace/verify')
  @SetMetadata('permissions', ['integrations.manage'])
  verifyWorkspace(@CurrentUser() user: User, @Ip() ip: string) {
    return this.integrations.verifyWorkspace(user, ip);
  }

  // ------------------------------------------------------------- personal

  @Get('me')
  me(@CurrentUser() user: User) {
    return this.integrations.me(user);
  }

  @Patch('me/preferences')
  preferences(
    @CurrentUser() user: User,
    @Body() body: IntegrationPreferencesDto,
  ) {
    return this.integrations.setPreferences(user, body);
  }

  @Get('calendar/:provider/connect')
  calendarConnect(
    @CurrentUser() user: User,
    @Param('provider') provider: string,
    @Query() query: ConnectQueryDto,
  ) {
    return this.integrations.calendarConnectUrl(user, provider, query.returnTo);
  }

  @Delete('calendar/:provider')
  disconnectCalendar(
    @CurrentUser() user: User,
    @Param('provider') provider: string,
    @Ip() ip: string,
  ) {
    return this.integrations.disconnectCalendar(user, provider, ip);
  }

  /** A question, not a change: answers 200. */
  @Post('calendar/availability')
  @HttpCode(200)
  availability(@CurrentUser() user: User, @Body() body: AvailabilityDto) {
    return this.integrations.checkAvailability(user, body);
  }

  @Post('feeds/:kind/reset')
  resetFeed(@CurrentUser() user: User, @Param('kind') kind: string) {
    return this.integrations.resetFeed(user, kind);
  }
}
