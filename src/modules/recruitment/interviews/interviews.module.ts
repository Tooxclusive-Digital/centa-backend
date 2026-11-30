import { Module } from '@nestjs/common';
import { InterviewsService } from './interviews.service';
import { InterviewsController } from './interviews.controller';
import { ScorecardTemplateService } from './scorecard.service';
import { InterviewEmailTemplateService } from './email-templates.service';
import { InterviewCalendarSource } from './interview-calendar.source';

@Module({
  controllers: [InterviewsController],
  providers: [
    InterviewsService,
    ScorecardTemplateService,
    InterviewEmailTemplateService,
    InterviewCalendarSource,
  ],
})
export class InterviewsModule {}
