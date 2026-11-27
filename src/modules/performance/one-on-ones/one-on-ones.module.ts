import { Module } from '@nestjs/common';

import { OneOnOnesController } from './one-on-ones.controller';
import { OneOnOnesService } from './one-on-ones.service';
import { OneOnOneNotifier } from './one-on-one-notifier.service';

@Module({
  controllers: [OneOnOnesController],
  providers: [OneOnOnesService, OneOnOneNotifier],
})
export class OneOnOnesModule {}
