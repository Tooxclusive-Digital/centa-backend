import { Module } from '@nestjs/common';

import { ClockInOutModule } from 'src/modules/time/clock-in-out/clock-in-out.module';

import { TeamController } from './team.controller';
import { TeamService } from './team.service';

@Module({
  imports: [ClockInOutModule],
  controllers: [TeamController],
  providers: [TeamService],
})
export class TeamModule {}
