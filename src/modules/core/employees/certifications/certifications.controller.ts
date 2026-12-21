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
import { CertificationsService } from './certifications.service';
import { CreateCertificationDto } from './dto/create-certification.dto';
import { UpdateCertificationDto } from './dto/update-certification.dto';
import { Audit } from 'src/modules/audit/audit.decorator';
import { AuditInterceptor } from 'src/modules/audit/audit.interceptor';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';
import { HR_RECORDS, OWN_OR_HR } from '../record-access';

@UseInterceptors(AuditInterceptor)
@Controller('employee-certifications')
export class CertificationsController extends BaseController {
  constructor(
    private readonly certificationsService: CertificationsService,
    private readonly permissions: PermissionsService,
  ) {
    super();
  }

  @Post(':employeeId')
  @UseGuards(JwtAuthGuard)
  async create(
    @Param('employeeId') employeeId: string,
    @Body() dto: CreateCertificationDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.permissions.assertEmployeeAccess(user, employeeId, OWN_OR_HR);
    return this.certificationsService.create(employeeId, dto, user.id, ip);
  }

  @Get(':id/all-certifications')
  @UseGuards(JwtAuthGuard)
  async findAll(@Param('id') id: string, @CurrentUser() user: User) {
    await this.permissions.assertEmployeeAccess(user, id, OWN_OR_HR);
    return this.certificationsService.findAll(id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    await this.assertAccess(user, id);
    return this.certificationsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCertificationDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.assertAccess(user, id);
    return this.certificationsService.update(id, dto, user.id, ip);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', HR_RECORDS)
  @Audit({
    action: 'Delete',
    entity: 'Employee Certification',
    getEntityId: (req) => req.params.id,
  })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    await this.assertAccess(user, id);
    return this.certificationsService.remove(id);
  }

  private async assertAccess(user: User, recordId: string) {
    await this.permissions.assertEmployeeAccess(
      user,
      await this.certificationsService.employeeIdOf(recordId),
      OWN_OR_HR,
    );
  }
}
