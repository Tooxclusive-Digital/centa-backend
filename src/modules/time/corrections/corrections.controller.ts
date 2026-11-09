import {
  Body,
  Controller,
  Get,
  Post,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { AttendanceCorrectionsService } from './corrections.service';
import { CreateCorrectionDto } from './dto/create-correction.dto';

@Controller('attendance-corrections')
export class AttendanceCorrectionsController extends BaseController {
  constructor(private readonly corrections: AttendanceCorrectionsService) {
    super();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['attendance.clockin'])
  create(@CurrentUser() user: User, @Body() dto: CreateCorrectionDto) {
    return this.corrections.create(user, dto);
  }

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['attendance.clockin'])
  mine(@CurrentUser() user: User) {
    return this.corrections.mine(user);
  }
}
