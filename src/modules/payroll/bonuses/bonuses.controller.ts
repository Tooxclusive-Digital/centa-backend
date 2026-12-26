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
} from '@nestjs/common';
import { BonusesService } from './bonuses.service';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';
import { CreateBonusDto } from './dto/create-bonus.dto';
import { UpdateBonusDto } from './dto/update-bonus.dto';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import type { User } from 'src/common/types/user.type';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';

@Controller('bonuses')
export class BonusesController extends BaseController {
  constructor(
    private readonly bonusesService: BonusesService,
    private readonly permissionsService: PermissionsService,
  ) {
    super();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.bonuses.manage'])
  create(@Body() createBonusDto: CreateBonusDto, @CurrentUser() user: User) {
    return this.bonusesService.create(user, createBonusDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.bonuses.read'])
  findAll(@CurrentUser() user: User) {
    return this.bonusesService.findAll(user.companyId);
  }

  @Get(':bonusId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.bonuses.read'])
  findOne(@Param('bonusId') bonusId: string, @CurrentUser() user: User) {
    return this.bonusesService.findOne(bonusId, user.companyId);
  }

  @Get('employee-bonuses/:employeeId')
  @UseGuards(JwtAuthGuard)
  async findEmployeeBonuses(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.permissionsService.assertEmployeeAccess(user, employeeId, {
      self: 'employees.read_self',
      any: 'payroll.bonuses.read',
    });
    return this.bonusesService.findAllEmployeeBonuses(
      user.companyId,
      employeeId,
    );
  }

  @Patch(':bonusId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.bonuses.manage'])
  update(
    @Param('bonusId') bonusId: string,
    @Body() updateBonusDto: UpdateBonusDto,
    @CurrentUser() user: User,
  ) {
    return this.bonusesService.update(bonusId, updateBonusDto, user);
  }

  @Delete(':bonusId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.bonuses.manage'])
  remove(@Param('bonusId') bonusId: string, @CurrentUser() user: User) {
    return this.bonusesService.remove(user, bonusId);
  }
}
