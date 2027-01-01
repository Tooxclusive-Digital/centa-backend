import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';

import { CompanyService } from 'src/modules/core/company/company.service';

import { AssessmentsService } from '../assessments/assessments.service';
import { PerformanceSettingsService } from '../performance-settings/performance-settings.service';
import { TrackJob } from 'src/common/jobs/track-job';

const MAX_REVIEWS_PER_COMPANY = 100;

/**
 * A manager review for everyone in the current cycle. Reviews and Appraisals
 * are now one model, so this creates reviews, not rows in the old tables.
 * Daily, to pick up new joiners; anyone who already has one is skipped.
 */
@Injectable()
export class AutoCreatePerformanceCronService {
  private readonly logger = new Logger(AutoCreatePerformanceCronService.name);

  constructor(
    private readonly companyService: CompanyService,
    private readonly settingsService: PerformanceSettingsService,
    private readonly assessments: AssessmentsService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_4AM)
  @TrackJob('reviews')
  async handlePerformanceAutomation() {
    const companies = await this.companyService.getAllCompanies();
    for (const company of companies) {
      try {
        const settings = await this.settingsService.getAllPerformanceSettings(
          company.id,
        );
        if (!(settings.auto_create_appraisals ?? true)) continue;

        const created = await this.assessments.createDueManagerReviews(
          company.id,
          MAX_REVIEWS_PER_COMPANY,
        );
        if (created) {
          this.logger.log(`Created ${created} review(s) for ${company.name}`);
        }
      } catch (error: any) {
        this.logger.error(
          `Automatic reviews failed for ${company.name}`,
          error?.stack ?? String(error),
        );
      }
    }
  }
}
