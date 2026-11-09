import {
  Body,
  Controller,
  Delete,
  Get,
  Ip,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  SetMetadata,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { ApprovalsService } from './approvals.service';
import {
  ActOnApprovalDto,
  APPROVAL_KINDS,
  ApprovalTimingDto,
  BulkApprovalDto,
  CreateDelegationDto,
  type ApprovalKind,
} from './dto/approvals.dto';

/**
 * Open to everyone with a login: what you may do depends on where you sit in
 * the reporting line, and each module checks it again when you act.
 */
const ANYONE = ['employees.read_self'];

@Controller('approvals')
export class ApprovalsController extends BaseController {
  constructor(private readonly approvals: ApprovalsService) {
    super();
  }

  @Get('inbox')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  inbox(@CurrentUser() user: User) {
    return this.approvals.inbox(user);
  }

  @Get('summary')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  summary(@CurrentUser() user: User) {
    return this.approvals.summary(user);
  }

  @Post('bulk')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  bulk(
    @CurrentUser() user: User,
    @Body() dto: BulkApprovalDto,
    @Ip() ip: string,
  ) {
    return this.approvals.actOnMany(user, dto, ip);
  }

  @Get('delegations')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  delegations(@CurrentUser() user: User) {
    return this.approvals.delegations(user);
  }

  @Post('delegations')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  createDelegation(
    @CurrentUser() user: User,
    @Body() dto: CreateDelegationDto,
  ) {
    return this.approvals.createDelegation(user, dto);
  }

  @Delete('delegations/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  revokeDelegation(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.approvals.revokeDelegation(user, id);
  }

  @Get('settings')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  timing(@CurrentUser() user: User) {
    return this.approvals.timing(user);
  }

  @Patch('settings')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['company.manage'])
  saveTiming(@CurrentUser() user: User, @Body() dto: ApprovalTimingDto) {
    return this.approvals.saveTiming(user, dto);
  }

  @Patch(':kind/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  act(
    @CurrentUser() user: User,
    @Param('kind') kind: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ActOnApprovalDto,
    @Ip() ip: string,
  ) {
    if (!APPROVAL_KINDS.includes(kind as ApprovalKind)) {
      throw new BadRequestException('Unknown approval type.');
    }
    return this.approvals.act(user, kind as ApprovalKind, id, dto, ip);
  }
}
