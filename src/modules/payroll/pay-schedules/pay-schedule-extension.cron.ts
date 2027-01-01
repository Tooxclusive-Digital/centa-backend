import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PaySchedulesService } from './pay-schedules.service';
import { TrackJob } from 'src/common/jobs/track-job';

/** Keeps every pay schedule a few periods ahead, so next pay date never runs out. */
@Injectable()
export class PayScheduleExtensionCron {
  private readonly logger = new Logger(PayScheduleExtensionCron.name);

  constructor(private readonly paySchedules: PaySchedulesService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  @TrackJob('pay-schedules')
  async extendSchedules() {
    const extended = await this.paySchedules.extendRunningOutSchedules();
    if (extended > 0) this.logger.log(`Extended ${extended} pay schedule(s)`);
  }
}
