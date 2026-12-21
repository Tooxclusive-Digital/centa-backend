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
} from '@nestjs/common';
import { FinanceService } from './finance.service';
import { CreateFinanceDto } from './dto/create-finance.dto';
import { Audit } from 'src/modules/audit/audit.decorator';
import { AuditInterceptor } from 'src/modules/audit/audit.interceptor';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';
import { HR_RECORDS, OWN_OR_HR } from '../record-access';

@UseInterceptors(AuditInterceptor)
@Controller('employee-finance')
export class FinanceController extends BaseController {
  constructor(
    private readonly financeService: FinanceService,
    private readonly permissions: PermissionsService,
  ) {
    super();
  }

  @Post(':employeeId')
  @UseGuards(JwtAuthGuard)
  async create(
    @Param('employeeId') employeeId: string,
    @Body() dto: CreateFinanceDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    await this.permissions.assertEmployeeAccess(user, employeeId, OWN_OR_HR);
    return this.financeService.upsert(employeeId, dto, user.id, ip);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    await this.permissions.assertEmployeeAccess(user, id, OWN_OR_HR);
    return this.financeService.findOne(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', HR_RECORDS)
  @Audit({
    action: 'Delete',
    entity: 'EmployeeFinancials',
    getEntityId: (req) => req.params.id,
  })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    await this.permissions.assertEmployeeAccess(user, id, OWN_OR_HR);
    return this.financeService.remove(id);
  }

  @Get('verify-account/:accountNumber/:bankCode')
  @UseGuards(JwtAuthGuard)
  verifyAccount(
    @Param('accountNumber') accountNumber: string,
    @Param('bankCode') bankCode: string,
  ) {
    return this.financeService.verifyBankAccount(accountNumber, bankCode);
  }
}
