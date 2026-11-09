import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { CalibrationService } from './calibration.service';
import { CalibrateDto } from './dto/calibrate.dto';

// Any login: the service allows HR and managers of managers.
const ANYONE = ['employees.read_self'];

@Controller('calibration')
export class CalibrationController extends BaseController {
  constructor(private readonly calibration: CalibrationService) {
    super();
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  overview(@CurrentUser() user: User, @Query('cycleId') cycleId?: string) {
    return this.calibration.overview(user, cycleId);
  }

  @Patch(':assessmentId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  adjust(
    @CurrentUser() user: User,
    @Param('assessmentId', ParseUUIDPipe) assessmentId: string,
    @Body() dto: CalibrateDto,
  ) {
    return this.calibration.adjust(user, assessmentId, dto.score, dto.reason);
  }
}
