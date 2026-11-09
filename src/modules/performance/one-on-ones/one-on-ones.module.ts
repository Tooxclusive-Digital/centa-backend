import { Module } from '@nestjs/common';

import { OneOnOnesController } from './one-on-ones.controller';
import { OneOnOnesService } from './one-on-ones.service';

@Module({
  controllers: [OneOnOnesController],
  providers: [OneOnOnesService],
})
export class OneOnOnesModule {}
