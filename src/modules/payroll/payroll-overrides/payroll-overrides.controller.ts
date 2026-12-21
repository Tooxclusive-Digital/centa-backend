import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import { PayrollOverridesService } from './payroll-overrides.service';
import { CreatePayrollOverrideDto } from './dto/create-payroll-override.dto';
import { UpdatePayrollOverrideDto } from './dto/update-payroll-override.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';

@Controller('payroll-overrides')
@UseGuards(JwtAuthGuard)
@SetMetadata('permissions', ['payroll.overrides.read'])
export class PayrollOverridesController {
  constructor(
    private readonly payrollOverridesService: PayrollOverridesService,
  ) {}

  @Post()
  @SetMetadata('permissions', ['payroll.overrides.manage'])
  create(
    @CurrentUser() user: User,
    @Body() createPayrollOverrideDto: CreatePayrollOverrideDto,
  ) {
    return this.payrollOverridesService.create(createPayrollOverrideDto, user);
  }

  @Get()
  findAll(@CurrentUser() user: User) {
    return this.payrollOverridesService.findAll(user.companyId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.payrollOverridesService.findOne(id, user.companyId);
  }

  @Patch(':id')
  @SetMetadata('permissions', ['payroll.overrides.manage'])
  update(
    @Param('id') id: string,
    @Body() updatePayrollOverrideDto: UpdatePayrollOverrideDto,
    @CurrentUser() user: User,
  ) {
    return this.payrollOverridesService.update(
      id,
      updatePayrollOverrideDto,
      user,
    );
  }
}
