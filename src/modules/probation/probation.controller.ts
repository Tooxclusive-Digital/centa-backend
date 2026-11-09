import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { RecommendProbationDto } from './dto/recommend-probation.dto';
import { ProbationService } from './probation.service';

@Controller('probation')
export class ProbationController extends BaseController {
  constructor(private readonly probation: ProbationService) {
    super();
  }

  // Any login: the service allows only the line manager or HR.
  @Post(':employeeId/recommendation')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_self'])
  recommend(
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
    @Body() dto: RecommendProbationDto,
    @CurrentUser() user: User,
  ) {
    return this.probation.recommend(user, employeeId, dto);
  }
}
