import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  NotFoundException,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import { BaseController } from 'src/common/interceptor/base.controller';
import { SalaryAdvanceService } from './salary-advance.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import {
  CreateSalaryAdvanceDto,
  UpdateLoanStatusDto,
} from './dto/create-salary-advance.dto';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import type { User } from 'src/common/types/user.type';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';

@Controller('salary-advance')
export class SalaryAdvanceController extends BaseController {
  constructor(
    private readonly salaryAdvanceService: SalaryAdvanceService,
    private readonly permissions: PermissionsService,
  ) {
    super();
  }

  /** Your own advances, or anyone's in the company if you run them. */
  private assertAccess(user: User, employeeId: string, self: string) {
    return this.permissions.assertEmployeeAccess(user, employeeId, {
      self,
      any: 'salary_advance.read_all',
    });
  }

  private async assertLoanAccess(user: User, loanId: string, self: string) {
    const loan = await this.salaryAdvanceService.getAdvanceById(loanId);
    if (!loan || loan.companyId !== user.companyId) {
      throw new NotFoundException('Loan not found');
    }
    await this.assertAccess(user, loan.employeeId, self);
    return loan;
  }

  // Request a new loan
  @Post('request/:employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.request'])
  async requestLoan(
    @Param('employeeId') employeeId: string,
    @Body() dto: CreateSalaryAdvanceDto,
    @CurrentUser() user: User,
  ) {
    await this.assertAccess(user, employeeId, 'salary_advance.request');
    return this.salaryAdvanceService.salaryAdvanceRequest(
      dto,
      employeeId,
      user,
    );
  }

  // Get all loans in the company
  @Get('')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.read_all'])
  async getLoans(@CurrentUser() user: User) {
    return this.salaryAdvanceService.getAdvances(user.companyId);
  }

  // Get loans by employee
  @Get('employee/:employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.read_employee'])
  async getLoansByEmployee(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.assertAccess(user, employeeId, 'salary_advance.read_employee');
    return this.salaryAdvanceService.getAdvancesAndRepaymentsByEmployee(
      employeeId,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.read_one'])
  async getLoanById(@Param('id') id: string, @CurrentUser() user: User) {
    return this.assertLoanAccess(user, id, 'salary_advance.read_one');
  }

  // Update loan status (approve/reject)
  @Patch('update-status/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.manage'])
  async updateLoanStatus(
    @Param('id') id: string,
    @Body() dto: UpdateLoanStatusDto,
    @CurrentUser() user: User,
  ) {
    await this.assertLoanAccess(user, id, 'salary_advance.manage');
    return this.salaryAdvanceService.updateAdvanceStatus(id, dto, user.id);
  }

  // Repay Loan
  @Post('repay/:loan_id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.repay'])
  async repayLoan(
    @Param('loan_id') loan_id: string,
    @Body('amount') amount: number,
    @CurrentUser() user: User,
  ) {
    await this.assertLoanAccess(user, loan_id, 'salary_advance.repay');
    return this.salaryAdvanceService.repayAdvance(loan_id, amount);
  }

  // Get All Repayments by Employee
  @Get('repayments/:employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.read_employee'])
  async getRepaymentsByEmployee(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.assertAccess(user, employeeId, 'salary_advance.read_employee');
    return this.salaryAdvanceService.getAdvancesAndRepaymentsByEmployee(
      employeeId,
    );
  }

  // Get Loan History for company
  @Get('history')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.history'])
  async getLoanHistoryByCompany(@CurrentUser() user: User) {
    return this.salaryAdvanceService.getAdvancesHistoryByCompany(
      user.companyId,
    );
  }

  // Get Loan History by Employee
  @Get('history/:employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['salary_advance.history_employee'])
  async getLoanHistoryByEmployee(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.assertAccess(
      user,
      employeeId,
      'salary_advance.history_employee',
    );
    return this.salaryAdvanceService.getAdvanceHistoryByEmployee(employeeId);
  }
}
