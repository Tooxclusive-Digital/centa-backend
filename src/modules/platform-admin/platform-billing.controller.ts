import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PlatformAuthGuard } from './guards/platform-auth.guard';
import { BillingPaymentsService } from 'src/modules/billing/payments.service';
import { SubscriptionsService } from 'src/modules/billing/subscriptions.service';
import {
  RecordPaymentDto,
  UpdatePlanDto,
  UpdateSubscriptionDto,
} from 'src/modules/billing/dto/platform-subscription.dto';

/**
 * Platform admins set the plans and their prices, manage each company's
 * subscription and record transfers that came to our own bank account.
 */
@Controller('platform/billing')
@UseGuards(PlatformAuthGuard)
export class PlatformBillingController {
  constructor(
    private readonly subscriptions: SubscriptionsService,
    private readonly payments: BillingPaymentsService,
  ) {}

  @Get('plans')
  plans() {
    return this.subscriptions.listPlansForPlatform();
  }

  @Patch('plans/:key')
  updatePlan(@Param('key') key: string, @Body() dto: UpdatePlanDto) {
    return this.subscriptions.updatePlan(key, dto);
  }

  @Get('companies')
  list() {
    return this.subscriptions.listForPlatform();
  }

  @Patch('companies/:companyId')
  update(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Body() dto: UpdateSubscriptionDto,
  ) {
    return this.subscriptions.updateForPlatform(companyId, dto);
  }

  /** A transfer has arrived: start the next period. */
  @Post('companies/:companyId/payments')
  @HttpCode(HttpStatus.OK)
  recordPayment(
    @Param('companyId', ParseUUIDPipe) companyId: string,
    @Body() dto: RecordPaymentDto,
  ) {
    return this.payments.recordPayment(companyId, dto);
  }

  /** The transfer for a company's bill is in our bank account. */
  @Post('payments/:reference/received')
  @HttpCode(HttpStatus.OK)
  recordTransfer(@Param('reference') reference: string) {
    return this.payments.recordTransfer(reference);
  }

  /** Sends the renewal notice now, whatever the date. */
  @Post('companies/:companyId/renewal-notice')
  @HttpCode(HttpStatus.OK)
  async sendNotice(@Param('companyId', ParseUUIDPipe) companyId: string) {
    return {
      sent: await this.subscriptions.sendRenewalNotice(companyId, {
        force: true,
      }),
    };
  }
}
