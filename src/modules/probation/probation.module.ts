import { Module } from '@nestjs/common';

import { ProbationController } from './probation.controller';
import { ProbationReminderCron } from './probation-reminder.cron';
import { ProbationService } from './probation.service';

@Module({
  controllers: [ProbationController],
  providers: [ProbationService, ProbationReminderCron],
  exports: [ProbationService],
})
export class ProbationModule {}
