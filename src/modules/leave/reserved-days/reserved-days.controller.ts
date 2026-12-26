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
import { ReservedDaysService } from './reserved-days.service';
import { CreateReservedDayDto } from './dto/create-reserved-day.dto';
import { UpdateReservedDayDto } from './dto/update-reserved-day.dto';
import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';

@Controller('reserved-days')
export class ReservedDaysController extends BaseController {
  constructor(
    private readonly reservedDaysService: ReservedDaysService,
    private readonly scope: TeamScopeService,
  ) {
    super();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['reserved_days.manage'])
  async create(
    @Body() createReservedDayDto: CreateReservedDayDto,
    @CurrentUser() user: User,
  ) {
    this.assertHr(user);
    return this.reservedDaysService.create(createReservedDayDto, user);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['reserved_days.read'])
  findAll(@CurrentUser() user: User) {
    return this.reservedDaysService.findAll(user.companyId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['reserved_days.read'])
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.reservedDaysService.findOne(id, user.companyId);
  }

  @Get('employee/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['reserved_days.manage'])
  async findByEmployee(@Param('id') id: string, @CurrentUser() user: User) {
    await this.scope.assertCanSee(user, 'leave', id);
    return this.reservedDaysService.findByEmployee(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['reserved_days.manage'])
  async update(
    @Param('id') id: string,
    @Body() updateReservedDayDto: UpdateReservedDayDto,
    @CurrentUser() user: User,
  ) {
    this.assertHr(user);
    return this.reservedDaysService.update(id, updateReservedDayDto, user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['reserved_days.manage'])
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    this.assertHr(user);
    return this.reservedDaysService.remove(id, user);
  }

  /** Company-wide calendar rules are HR's, not a line manager's. */
  private assertHr(user: User) {
    if (!this.scope.seesEveryone(user, 'leave')) {
      throw new ForbiddenException('Only HR can change this.');
    }
  }
}
