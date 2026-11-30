import { Module } from '@nestjs/common';

import { OneOnOnesController } from './one-on-ones.controller';
import { OneOnOnesService } from './one-on-ones.service';
import { OneOnOneCalendarSource } from './one-on-one-calendar.source';
import { OneOnOneNotifier } from './one-on-one-notifier.service';

@Module({
  controllers: [OneOnOnesController],
  providers: [OneOnOnesService, OneOnOneNotifier, OneOnOneCalendarSource],
})
export class OneOnOnesModule {}
