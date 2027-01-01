import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';

import { OffboardingService } from './offboarding.service';
import { TrackJob } from 'src/common/jobs/track-job';

/**
 * Each night, people whose last day has passed leave: their status and end
 * date are set and their sign-in stops working.
 */
@Injectable()
export class OffboardingLeaversCron {
  private readonly logger = new Logger(OffboardingLeaversCron.name);

  constructor(private readonly offboarding: OffboardingService) {}

  @Cron('10 0 * * *', { timeZone: 'Africa/Lagos' })
  @TrackJob('leavers')
  async run() {
    const left = await this.offboarding.applyDueLeavers();
    if (left) this.logger.log({ left }, 'Applied leavers');
  }
}
