import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseInterceptors,
  UseGuards,
  SetMetadata,
  Ip,
  Patch,
} from '@nestjs/common';
import { GroupsService } from './groups.service';
import { AddGroupMembersDto, CreateGroupDto } from './dto/create-group.dto';
import { UpdateGroupDto } from './dto/update-group.dto';
import { Audit } from 'src/modules/audit/audit.decorator';
import { AuditInterceptor } from 'src/modules/audit/audit.interceptor';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';

@UseInterceptors(AuditInterceptor)
@Controller('employee-groups')
@UseGuards(JwtAuthGuard)
@SetMetadata('permissions', ['employees.manage'])
export class GroupsController extends BaseController {
  constructor(private readonly groupsService: GroupsService) {
    super();
  }

  @Post()
  create(
    @Body() createGroupDto: CreateGroupDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    return this.groupsService.create(createGroupDto, user, ip);
  }

  @Post(':id/members')
  addMembers(
    @Param('id') id: string,
    @Body() employeeIds: AddGroupMembersDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    return this.groupsService.addMembers(id, employeeIds, user, ip);
  }

  /** Managers pick a team when they set it a goal. */
  @Get()
  @SetMetadata('anyPermissions', [
    'employees.manage',
    'performance.goals.approve',
  ])
  findAll(@CurrentUser() user: User) {
    return this.groupsService.findAll(user.companyId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.groupsService.findOne(id, user.companyId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateGroupDto: UpdateGroupDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    return this.groupsService.update(id, updateGroupDto, user, ip);
  }

  @Audit({
    action: 'DeleteGroup',
    entity: 'Group',
    getEntityId: (req) => req.params.id,
  })
  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.groupsService.remove(id, user);
  }

  @Delete(':id/members')
  removeMembers(
    @Param('id') id: string,
    @Body() employeeIds: AddGroupMembersDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    return this.groupsService.removeMembers(id, employeeIds, user, ip);
  }
}
