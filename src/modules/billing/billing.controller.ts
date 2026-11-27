import {
  Body,
  Controller,
  Get,
  Patch,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { AllowWhenReadOnly } from './allow-when-read-only.decorator';
import { UpdateBillingDetailsDto } from './dto/update-billing-details.dto';
import { SubscriptionsService } from './subscriptions.service';

/** The Billing and plan page: managers and above see it, admins edit it. */
@Controller('billing')
@UseGuards(JwtAuthGuard)
@AllowWhenReadOnly()
export class BillingController extends BaseController {
  constructor(private readonly subscriptions: SubscriptionsService) {
    super();
  }

  @Get()
  @SetMetadata('permissions', ['billing.read'])
  summary(@CurrentUser() user: User) {
    return this.subscriptions.summary(user.companyId);
  }

  @Patch('details')
  @SetMetadata('permissions', ['billing.manage'])
  updateDetails(
    @CurrentUser() user: User,
    @Body() dto: UpdateBillingDetailsDto,
  ) {
    return this.subscriptions.updateBillingDetails(user.companyId, dto);
  }
}
