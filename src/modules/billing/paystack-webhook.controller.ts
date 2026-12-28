import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import type { RequestWithRawBody } from 'src/common/http/raw-body';
import { BillingPaymentsService } from './payments.service';

/**
 * Where Paystack tells us about payments for CentaHR itself. Nobody signs
 * in here: each message is signed with our secret key instead.
 */
@Controller('webhooks/paystack')
export class PaystackWebhookController {
  constructor(private readonly payments: BillingPaymentsService) {}

  @Post('billing')
  @HttpCode(HttpStatus.OK)
  async receive(
    @Req() request: RequestWithRawBody,
    @Headers('x-paystack-signature') signature: string | undefined,
    @Body() event: Record<string, unknown>,
  ) {
    if (
      !request.rawBody ||
      !this.payments.isSigned(request.rawBody, signature)
    ) {
      throw new UnauthorizedException();
    }
    await this.payments.onMessage(event);
    return { received: true };
  }
}
