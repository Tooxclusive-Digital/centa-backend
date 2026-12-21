import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Put,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { PusherService } from './services/pusher.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { CurrentUser } from '../auth/decorator/current-user.decorator';
import type { User } from 'src/common/types/user.type';
import { PushNotificationService } from './services/push-notification.service';
import { SendToEmployeeDto } from './dto/send-to-employee.dto';
import { RegisterDeviceDto } from './dto/register-device.dto';
import { CreateMessageDto } from './dto/create-message.dto';
import { ContactEmailService } from './services/contact-email.service';
import { PermissionsService } from '../auth/permissions/permissions.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
// import { BroadcastAppUpdateDto } from './dto/broadcast-app-update.dto';

@Controller('')
export class NotificationController extends BaseController {
  constructor(
    private pusher: PusherService,
    private push: PushNotificationService,
    private contactEmailService: ContactEmailService,
    private readonly permissions: PermissionsService,
    private readonly scope: TeamScopeService,
  ) {
    super();
  }

  /** The bell in the dashboard's top bar. */
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['dashboard.login'])
  @Get('my-notifications')
  async getUserNotifications(@CurrentUser() user: User) {
    return this.pusher.getUserNotifications(user.companyId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('employee-notifications/:employeeId')
  async getEmployeeNotifications(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    await this.assertOwn(user, employeeId);
    return this.pusher.getEmployeeNotifications(user.companyId, employeeId);
  }

  /** The dashboard's bell is the whole company's; anyone else clears their own. */
  @UseGuards(JwtAuthGuard)
  @Put('mark-as-read/:id')
  async markAsRead(@Param('id') id: string, @CurrentUser() user: User) {
    const sharesTheBell = user.permissions.includes('dashboard.login');
    return this.pusher.markAsRead(
      id,
      user.companyId,
      sharesTheBell ? undefined : user.id,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('push-devices/:id')
  async registerDevice(
    @Param('id') id: string,
    @Body() dto: RegisterDeviceDto,
    @CurrentUser() user: User,
  ) {
    await this.assertOwn(user, id);
    await this.push.saveToken(id, dto.expoPushToken, user.companyId, {
      platform: dto.platform,
      deviceId: dto.deviceId,
      appVersion: dto.appVersion,
    });
    return { status: 'ok' };
  }

  @UseGuards(JwtAuthGuard)
  @Delete('devices/:token')
  async unregisterDevice(
    @Param('token') token: string,
    @CurrentUser() user: User,
  ) {
    await this.push.deleteToken(token, user.id);
    return { status: 'ok' };
  }

  /** HR writes to one of their people. */
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['announcements.manage', 'company.manage'])
  @Post('send-notifications/:employeeId')
  async sendToEmployee(
    @Param('employeeId') employeeId: string,
    @Body() dto: SendToEmployeeDto,
    @CurrentUser() user: User,
  ) {
    await this.permissions.assertEmployeeAccess(user, employeeId, {
      self: 'announcements.manage',
      any: 'announcements.manage',
    });
    await this.push.createAndSendToEmployee(employeeId, dto);
    return { status: 'queued' };
  }

  // @Post('broadcast-app-update')
  // async broadcastAppUpdate(@Body() dto: BroadcastAppUpdateDto) {
  //   const { platforms, durable, ...msg } = dto;
  //   const res = await this.push.broadcastAppUpdate(msg, {
  //     platforms,
  //     durable,
  //   });
  //   return { status: 'queued', ...res };
  // }

  @UseGuards(JwtAuthGuard)
  @Get('expo-notifications/unread-count/:employeeId')
  async getUnreadCount(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.assertOwn(user, employeeId);
    return this.push.getUnreadCount(employeeId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('expo-notifications/:employeeId')
  async getNotificationsForEmployee(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.assertOwn(user, employeeId);
    return this.push.getNotificationsForEmployee(employeeId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('expo-notifications/:id/read')
  async markRead(@Param('id') id: string, @CurrentUser() user: User) {
    return this.push.markRead(id, user.id);
  }

  /** The website's contact form, so there's no one signed in. */
  @Post('email-contact')
  async sendContactEmail(@Body() dto: CreateMessageDto) {
    await this.contactEmailService.sendContactEmail(dto);
    return { status: 'queued' };
  }

  /** Notifications and phones belong to one person: the app sends their ID. */
  private async assertOwn(user: User, employeeId: string) {
    if (!(await this.scope.isOwnRecord(user, employeeId))) {
      throw new ForbiddenException('These are someone else’s notifications.');
    }
  }
}
