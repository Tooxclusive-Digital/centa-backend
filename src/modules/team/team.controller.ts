import {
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

import { TeamTasksService } from './team-tasks.service';
import { TeamService } from './team.service';

@Controller('team')
export class TeamController extends BaseController {
  constructor(
    private readonly team: TeamService,
    private readonly tasks: TeamTasksService,
  ) {
    super();
  }

  // A checklist item that falls to the line manager.
  @Patch('tasks/:kind/:id/complete')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_self'])
  completeTask(
    @CurrentUser() user: User,
    @Param('kind') kind: 'onboarding' | 'offboarding',
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.tasks.complete(user, kind, id);
  }

  // Open to any login: it only ever returns the people under you.
  @Get('overview')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_self'])
  overview(@CurrentUser() user: User, @Query('include') include?: string) {
    // ?include=one_on_ones adds one-to-ones to Coming up.
    const extras = (include ?? '').split(',');
    return this.team.overview(user, {
      oneOnOnes: extras.includes('one_on_ones'),
    });
  }
}
