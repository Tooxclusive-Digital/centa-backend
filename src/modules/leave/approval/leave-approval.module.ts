import { Module } from '@nestjs/common';
import { LeaveApprovalService } from './leave-approval.service';
import { LeaveApprovalController } from './leave-approval.controller';
import { LeaveBalanceService } from '../balance/leave-balance.service';
import { LeaveSettingsService } from '../settings/leave-settings.service';
import { LeaveAutoApproveCron } from './leave-auto-approve.cron';
import { LeaveCalendarSource } from './leave-calendar.source';

@Module({
  controllers: [LeaveApprovalController],
  providers: [
    LeaveApprovalService,
    LeaveBalanceService,
    LeaveSettingsService,
    LeaveAutoApproveCron,
    LeaveCalendarSource,
  ],
  exports: [LeaveApprovalService],
})
export class LeaveApprovalModule {}
