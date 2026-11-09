import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { LeaveApprovalService } from './leave-approval.service';

/** Applies each company's "auto-approve after N days" leave setting. */
@Injectable()
export class LeaveAutoApproveCron {
  private readonly logger = new Logger(LeaveAutoApproveCron.name);

  constructor(private readonly leaveApproval: LeaveApprovalService) {}

  @Cron(CronExpression.EVERY_DAY_AT_7AM)
  async run() {
    const approved = await this.leaveApproval.autoApproveStaleRequests();
    if (approved > 0)
      this.logger.log(`Auto-approved ${approved} leave request(s)`);
  }
}
