import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Res,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { AllowWhenReadOnly } from './allow-when-read-only.decorator';
import { BillingOverviewService } from './billing-overview.service';
import { AutoPayDto, ChangePlanDto, CheckoutDto } from './dto/billing.dto';
import { UpdateBillingDetailsDto } from './dto/update-billing-details.dto';
import { BillingPaymentsService } from './payments.service';
import { receiptPdf } from './receipt-pdf';
import { SubscriptionsService } from './subscriptions.service';

/**
 * The Billing pages. Managers and above can look. Only admins can pay or
 * change anything (HR managers too, in a company with no admin), which the
 * services check, as it depends on the company as well as the role.
 */
@Controller('billing')
@UseGuards(JwtAuthGuard)
@SetMetadata('permissions', ['billing.read'])
@AllowWhenReadOnly()
export class BillingController extends BaseController {
  constructor(
    private readonly subscriptions: SubscriptionsService,
    private readonly overview: BillingOverviewService,
    private readonly payments: BillingPaymentsService,
  ) {
    super();
  }

  @Get()
  summary(@CurrentUser() user: User) {
    return this.overview.overview(user);
  }

  @Patch('details')
  async updateDetails(
    @CurrentUser() user: User,
    @Body() dto: UpdateBillingDetailsDto,
  ) {
    await this.payments.assertCanManage(user);
    return this.subscriptions.updateBillingDetails(user.companyId, dto);
  }

  /** What each plan costs this company, and what picking it would do. */
  @Get('options')
  options(@CurrentUser() user: User) {
    return this.payments.options(user.companyId);
  }

  /** Counts from every module, so only for those who choose the plan. */
  @Get('usage')
  async usage(@CurrentUser() user: User) {
    await this.payments.assertCanManage(user);
    return this.overview.usage(user.companyId);
  }

  // ---- Paying ----

  @Post('checkout')
  @HttpCode(HttpStatus.OK)
  checkout(@CurrentUser() user: User, @Body() dto: CheckoutDto) {
    return this.payments.checkout(user, dto);
  }

  /** Charges the saved card for a bill that's due. */
  @Post('pay-now')
  @HttpCode(HttpStatus.OK)
  payNow(@CurrentUser() user: User) {
    return this.payments.payNow(user);
  }

  @Get('transfers/:reference')
  transfer(@CurrentUser() user: User, @Param('reference') reference: string) {
    return this.payments.transfer(user.companyId, reference);
  }

  @Get('payments')
  history(@CurrentUser() user: User) {
    return this.payments.history(user.companyId);
  }

  /** Back from Paystack's page: checks whether the payment went through. */
  @Post('payments/:reference/confirm')
  @HttpCode(HttpStatus.OK)
  confirm(@CurrentUser() user: User, @Param('reference') reference: string) {
    return this.payments.confirm(user, reference);
  }

  @Get('payments/:id/receipt')
  async receipt(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Res() reply: FastifyReply,
  ) {
    const receipt = await this.payments.receipt(user.companyId, id);
    const pdf = await receiptPdf(receipt);
    return reply
      .header('Content-Type', 'application/pdf')
      .header(
        'Content-Disposition',
        `attachment; filename="CentaHR-receipt-${receipt.receiptNumber}.pdf"`,
      )
      .header('Content-Length', pdf.length)
      .send(pdf);
  }

  // ---- The saved card ----

  @Post('card')
  @HttpCode(HttpStatus.OK)
  changeCard(@CurrentUser() user: User) {
    return this.payments.changeCard(user);
  }

  @Patch('auto-pay')
  setAutoPay(@CurrentUser() user: User, @Body() dto: AutoPayDto) {
    return this.payments.setAutoPay(user, dto.on);
  }

  // ---- A change that starts later ----

  @Post('change')
  @HttpCode(HttpStatus.OK)
  changeLater(@CurrentUser() user: User, @Body() dto: ChangePlanDto) {
    return this.payments.changeLater(user, dto);
  }

  @Delete('change')
  cancelChange(@CurrentUser() user: User) {
    return this.payments.cancelChange(user);
  }
}
