import { Module } from '@nestjs/common';

import { ClockInOutModule } from 'src/modules/time/clock-in-out/clock-in-out.module';

import { TeamController } from './team.controller';
import { OffboardingModule } from 'src/modules/lifecycle/offboarding/offboarding.module';
import { ProbationModule } from 'src/modules/probation/probation.module';

import { ApprovalsModule } from 'src/modules/approvals/approvals.module';
import { CalibrationModule } from 'src/modules/performance/calibration/calibration.module';

import { TeamDigestCron } from './team-digest.cron';
import { TeamTasksService } from './team-tasks.service';
import { TeamService } from './team.service';

@Module({
  imports: [
    ClockInOutModule,
    ProbationModule,
    OffboardingModule,
    ApprovalsModule,
    CalibrationModule,
  ],
  controllers: [TeamController],
  providers: [TeamService, TeamTasksService, TeamDigestCron],
})
export class TeamModule {}
