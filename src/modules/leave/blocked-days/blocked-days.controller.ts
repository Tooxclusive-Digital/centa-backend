import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  SetMetadata,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { BlockedDaysService } from './blocked-days.service';
import { CreateBlockedDayDto } from './dto/create-blocked-day.dto';
import { UpdateBlockedDayDto } from './dto/update-blocked-day.dto';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';

@Controller('blocked-days')
export class BlockedDaysController extends BaseController {
  constructor(
    private readonly blockedDaysService: BlockedDaysService,
    private readonly scope: TeamScopeService,
  ) {
    super();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.blocked_days.manage'])
  async create(
    @Body() createBlockedDayDto: CreateBlockedDayDto,
    @CurrentUser() user: User,
  ) {
    this.assertHr(user);
    return this.blockedDaysService.create(createBlockedDayDto, user);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.blocked_days.read'])
  findAll(@CurrentUser() user: User) {
    return this.blockedDaysService.findAll(user.companyId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.blocked_days.read'])
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.blockedDaysService.findOne(id, user.companyId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.blocked_days.manage'])
  async update(
    @Param('id') id: string,
    @Body() updateBlockedDayDto: UpdateBlockedDayDto,
    @CurrentUser() user: User,
  ) {
    this.assertHr(user);
    return this.blockedDaysService.update(id, updateBlockedDayDto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['leave.blocked_days.manage'])
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    this.assertHr(user);
    return this.blockedDaysService.remove(id, user);
  }

  /** Company-wide calendar rules are HR's, not a line manager's. */
  private assertHr(user: User) {
    if (!this.scope.seesEveryone(user, 'leave')) {
      throw new ForbiddenException('Only HR can change this.');
    }
  }
}
