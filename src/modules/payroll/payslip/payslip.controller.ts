import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import { PayslipService } from './payslip.service';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import type { User } from 'src/common/types/user.type';
import { BaseController } from 'src/common/interceptor/base.controller';

@Controller('payslip')
export class PayslipController extends BaseController {
  constructor(
    private readonly payslipService: PayslipService,
    private readonly permissionsService: PermissionsService,
  ) {
    super();
  }

  @Get('payslips/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.payslips.read_all'])
  async getCompanyPayslips(@CurrentUser() user: User, @Param('id') id: string) {
    return this.payslipService.getCompanyPayslipsById(user.companyId, id);
  }

  @Get('employee-payslip-summary/:employeeId')
  @UseGuards(JwtAuthGuard)
  async getEmployeePayslipSummary(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    await this.permissionsService.assertEmployeeAccess(user, employeeId, {
      self: 'payroll.payslips.read_self',
      any: 'payroll.payslips.read_all',
    });
    return this.payslipService.getEmployeePayslipSummary(employeeId);
  }

  @Get('employee-payslip')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.payslips.read_self'])
  async getEmployeePayslips(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    return this.payslipService.getEmployeePayslipSummary(user.id);
  }

  @Get('employee-payslip/:payslipId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.payslips.read_self'])
  async getEmployeePayslip(
    @Param('payslipId') payslipId: string,
    @CurrentUser() user: User,
  ) {
    const payslip = await this.allowed(payslipId, user);
    return {
      ...payslip,
      pdf_url: await this.payslipService.pdfLink(payslip.pdf_url),
    };
  }

  /** A link to the PDF, valid for five minutes. */
  @Get('employee-payslip/:payslipId/pdf')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['payroll.payslips.read_self'])
  async getEmployeePayslipPdf(
    @Param('payslipId', ParseUUIDPipe) payslipId: string,
    @CurrentUser() user: User,
  ) {
    const payslip = await this.allowed(payslipId, user);
    const url = await this.payslipService.pdfLink(payslip.pdf_url, {
      disposition: `inline; filename="Payslip-${payslip.payroll_month}.pdf"`,
    });
    if (!url) {
      throw new NotFoundException('This payslip has no PDF yet.');
    }
    return { url };
  }

  /** The payslip, if it is theirs or they may see everyone's. */
  private async allowed(payslipId: string, user: User) {
    const payslip = await this.payslipService.getEmployeePayslip(payslipId);
    if (!payslip || payslip.companyId !== user.companyId) {
      throw new NotFoundException('Payslip not found');
    }
    await this.permissionsService.assertEmployeeAccess(
      user,
      payslip.employeeId,
      { self: 'payroll.payslips.read_self', any: 'payroll.payslips.read_all' },
    );
    return payslip;
  }
}
