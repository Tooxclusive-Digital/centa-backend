import { Controller, Get, SetMetadata, UseGuards } from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { TeamService } from './team.service';

@Controller('team')
export class TeamController extends BaseController {
  constructor(private readonly team: TeamService) {
    super();
  }

  // Open to any login: it only ever returns the people under you.
  @Get('overview')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_self'])
  overview(@CurrentUser() user: User) {
    return this.team.overview(user);
  }
}
