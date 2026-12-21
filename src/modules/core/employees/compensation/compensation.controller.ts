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
import { CompensationService } from './compensation.service';
import { CreateCompensationDto } from './dto/create-compensation.dto';
import { UpdateCompensationDto } from './dto/update-compensation.dto';
import { Audit } from 'src/modules/audit/audit.decorator';
import { AuditInterceptor } from 'src/modules/audit/audit.interceptor';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';
import { HR_RECORDS, OWN_OR_HR } from '../record-access';

@UseInterceptors(AuditInterceptor)
@Controller('employee-compensation')
export class CompensationController extends BaseController {
  constructor(
    private readonly compensationService: CompensationService,
    private readonly permissions: PermissionsService,
  ) {
    super();
  }

  @Post(':employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', HR_RECORDS)
  async create(
    @Param('employeeId') employeeId: string,
    @Body() dto: CreateCompensationDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.permissions.assertEmployeeAccess(user, employeeId, OWN_OR_HR);
    return this.compensationService.upsert(employeeId, dto, user.id, ip);
  }

  @Get(':id/all')
  @UseGuards(JwtAuthGuard)
  async findAll(@Param('id') id: string, @CurrentUser() user: User) {
    await this.permissions.assertEmployeeAccess(user, id, OWN_OR_HR);
    return this.compensationService.findAll(id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    await this.assertAccess(user, id);
    return this.compensationService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', HR_RECORDS)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCompensationDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.assertAccess(user, id);
    return this.compensationService.update(id, dto, user.id, ip);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', HR_RECORDS)
  @Audit({
    action: 'Delete EmployeeCompensation',
    entity: 'EmployeeCompensation',
    getEntityId: (req) => req.params.id,
  })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    await this.assertAccess(user, id);
    return this.compensationService.remove(id);
  }

  private async assertAccess(user: User, recordId: string) {
    await this.permissions.assertEmployeeAccess(
      user,
      await this.compensationService.employeeIdOf(recordId),
      OWN_OR_HR,
    );
  }
}
