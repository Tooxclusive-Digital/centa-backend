import { Global, Module } from '@nestjs/common';

import { CompanySettingsModule } from 'src/company-settings/company-settings.module';

import { ApprovalRoutingService } from './approval-routing.service';

/** Approval routing for every module: steps → people, stand-ins, escalation. */
@Global()
@Module({
  imports: [CompanySettingsModule],
  providers: [ApprovalRoutingService],
  exports: [ApprovalRoutingService],
})
export class ApprovalRoutingModule {}
