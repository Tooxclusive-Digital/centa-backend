import { Module } from '@nestjs/common';
import { BillingController } from './billing.controller';
import { BillingCron } from './billing.cron';
import { BillingOverviewService } from './billing-overview.service';
import { BillingPaymentsService } from './payments.service';
import { PaystackBillingClient } from './paystack-billing.client';
import { PaystackWebhookController } from './paystack-webhook.controller';
import { SubscriptionsService } from './subscriptions.service';

@Module({
  controllers: [BillingController, PaystackWebhookController],
  providers: [
    SubscriptionsService,
    BillingPaymentsService,
    BillingOverviewService,
    PaystackBillingClient,
    BillingCron,
  ],
  exports: [SubscriptionsService, BillingPaymentsService],
})
export class BillingModule {}
