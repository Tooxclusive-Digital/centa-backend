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
import { SubscriptionsService } from 'src/modules/billing/subscriptions.service';
import {
  RecordPaymentDto,
  UpdatePlanDto,
  UpdateSubscriptionDto,
} from 'src/modules/billing/dto/platform-subscription.dto';

/**
 * Platform admins set the plans and their prices, manage each company's
 * subscription and record transfers.
 */
@Controller('platform/billing')
@UseGuards(PlatformAuthGuard)
export class PlatformBillingController {
  constructor(private readonly subscriptions: SubscriptionsService) {}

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
    return this.subscriptions.recordPayment(companyId, dto);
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
