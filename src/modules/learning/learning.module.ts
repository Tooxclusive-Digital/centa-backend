import { Module } from '@nestjs/common';

import { CompanySettingsModule } from 'src/company-settings/company-settings.module';

import { CertificatesService } from './certificates.service';
import { CourseLibrary } from './course-library.service';
import { EnrolmentsService } from './enrolments.service';
import { LearningAdminService } from './learning-admin.service';
import { LearningNoticesService } from './learning-notices.service';
import { LearningRecordsService } from './learning-records.service';
import { LearningRemindersService } from './learning-reminders.service';
import { LearningRulesService } from './learning-rules.service';
import { LearningController } from './learning.controller';
import { MyLearningService } from './my-learning.service';

/** Courses written by Centa, that companies assign to their people. */
@Module({
  imports: [CompanySettingsModule],
  controllers: [LearningController],
  providers: [
    CertificatesService,
    CourseLibrary,
    EnrolmentsService,
    LearningAdminService,
    LearningNoticesService,
    LearningRecordsService,
    LearningRemindersService,
    LearningRulesService,
    MyLearningService,
  ],
})
export class LearningModule {}
