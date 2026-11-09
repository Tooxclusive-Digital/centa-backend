import { Module } from '@nestjs/common';
import { PaySchedulesService } from './pay-schedules.service';
import { PaySchedulesController } from './pay-schedules.controller';
import { PayScheduleExtensionCron } from './pay-schedule-extension.cron';

@Module({
  controllers: [PaySchedulesController],
  providers: [PaySchedulesService, PayScheduleExtensionCron],
  exports: [PaySchedulesService],
})
export class PaySchedulesModule {}
