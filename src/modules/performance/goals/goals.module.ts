import { Module } from '@nestjs/common';
import { GoalsService } from './goals.service';
import { GoalsController } from './goals.controller';
import { GoalActivityService } from './goal-activity.service';
import { PerformancePolicyController } from './goal-policy.controller';
import { PolicyService } from './goal-policy.service';
import { BullModule } from '@nestjs/bullmq';
import { GoalCheckinCronService } from './goal-checkin-cron.service';
import { GoalRolloverCronService } from './goal-rollover-cron.service';
import { CycleService } from '../cycle/cycle.service';
import { FeedbackModule } from '../feedback/feedback.module';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'emailQueue',
    }),
    FeedbackModule,
  ],
  controllers: [GoalsController, PerformancePolicyController],
  providers: [
    GoalsService,
    GoalActivityService,
    PolicyService,
    GoalCheckinCronService,
    GoalRolloverCronService,
    CycleService,
  ],
  exports: [GoalsService],
})
export class GoalsModule {}
