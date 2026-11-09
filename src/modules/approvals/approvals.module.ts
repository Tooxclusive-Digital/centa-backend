import { Module } from '@nestjs/common';

import { AssetsRequestModule } from 'src/modules/assets/assets-request/assets-request.module';
import { ExpensesModule } from 'src/modules/expenses/expenses.module';
import { LeaveApprovalModule } from 'src/modules/leave/approval/leave-approval.module';
import { GoalsModule } from 'src/modules/performance/goals/goals.module';
import { ProbationModule } from 'src/modules/probation/probation.module';
import { AttendanceCorrectionsModule } from 'src/modules/time/corrections/corrections.module';

import { ApprovalReminderCron } from './approval-reminder.cron';
import { ApprovalsController } from './approvals.controller';
import { ApprovalsService } from './approvals.service';
import { PendingApprovalsService } from './pending-approvals.service';

@Module({
  imports: [
    LeaveApprovalModule,
    ExpensesModule,
    AssetsRequestModule,
    GoalsModule,
    AttendanceCorrectionsModule,
    ProbationModule,
  ],
  controllers: [ApprovalsController],
  providers: [PendingApprovalsService, ApprovalsService, ApprovalReminderCron],
  exports: [ApprovalsService],
})
export class ApprovalsModule {}
