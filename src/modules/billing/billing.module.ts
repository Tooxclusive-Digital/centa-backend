import { Module } from '@nestjs/common';
import { BillingController } from './billing.controller';
import { BillingCron } from './billing.cron';
import { SubscriptionsService } from './subscriptions.service';

@Module({
  controllers: [BillingController],
  providers: [SubscriptionsService, BillingCron],
  exports: [SubscriptionsService],
})
export class BillingModule {}
