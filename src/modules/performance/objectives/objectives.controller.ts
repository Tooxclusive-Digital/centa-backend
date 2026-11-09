import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { CreateObjectiveDto, UpdateObjectiveDto } from './dto/objectives.dto';
import { ObjectivesService } from './objectives.service';

const READ = ['performance.goals.read'];

@Controller('performance-objectives')
export class ObjectivesController extends BaseController {
  constructor(private readonly objectives: ObjectivesService) {
    super();
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', READ)
  overview(@CurrentUser() user: User, @Query('cycleId') cycleId?: string) {
    return this.objectives.overview(user, cycleId);
  }

  // Who can write is decided in the service: HR, or people with reports.
  @Post()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', READ)
  create(@CurrentUser() user: User, @Body() dto: CreateObjectiveDto) {
    return this.objectives.create(user, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', READ)
  update(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateObjectiveDto,
  ) {
    return this.objectives.update(user, id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', READ)
  archive(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.objectives.archive(user, id);
  }
}
