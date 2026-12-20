import { Controller, Get, Query, SetMetadata, UseGuards } from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { PeopleReportQueryDto } from './dto/people-report-query.dto';
import { PeopleReportService } from './people-report.service';

/** The company's people over time: for whoever runs the staff list. */
const PEOPLE = ['employees.manage'];

@Controller('people-report')
export class PeopleReportController extends BaseController {
  constructor(private readonly reports: PeopleReportService) {
    super();
  }

  @Get('headcount')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', PEOPLE)
  headcount(@CurrentUser() user: User, @Query() q: PeopleReportQueryDto) {
    return this.reports.headcount(user.companyId, q);
  }

  @Get('movements')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', PEOPLE)
  movements(@CurrentUser() user: User, @Query() q: PeopleReportQueryDto) {
    return this.reports.movements(user.companyId, q);
  }

  @Get('turnover')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', PEOPLE)
  turnover(@CurrentUser() user: User, @Query() q: PeopleReportQueryDto) {
    return this.reports.turnover(user.companyId, q);
  }

  @Get('tenure')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', PEOPLE)
  tenure(@CurrentUser() user: User, @Query() q: PeopleReportQueryDto) {
    return this.reports.tenure(user.companyId, q);
  }
}
