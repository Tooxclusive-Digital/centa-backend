import { Module } from '@nestjs/common';
import { AnnouncementService } from './announcement.service';
import { AnnouncementController } from './announcement.controller';
import { CommentService } from './comment.service';
import { ReactionService } from './reaction.service';
import { CategoryService } from './category.service';
import { BullModule } from '@nestjs/bullmq';
import { FeedbackModule } from '../performance/feedback/feedback.module';
import { FeedController } from './feed/feed.controller';
import { FeedSettingsService } from './feed/feed-settings.service';
import { CompanyValuesService } from './feed/company-values.service';
import { CultureReportService } from './feed/culture-report.service';
import { ShoutoutsService } from './feed/shoutouts.service';
import { CelebrationsService } from './feed/celebrations.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'emailQueue',
    }),
    // A shoutout is also praise in the person's feedback.
    FeedbackModule,
  ],
  controllers: [AnnouncementController, FeedController],
  providers: [
    AnnouncementService,
    CommentService,
    ReactionService,
    CategoryService,
    FeedSettingsService,
    CompanyValuesService,
    ShoutoutsService,
    CultureReportService,
    // Posts each day's birthdays, work anniversaries and welcomes.
    CelebrationsService,
  ],
  exports: [AnnouncementService, FeedSettingsService],
})
export class AnnouncementModule {}
