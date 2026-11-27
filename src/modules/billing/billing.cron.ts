import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { and, eq, inArray, lt } from 'drizzle-orm';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { CacheService } from 'src/common/cache/cache.service';
import { companySubscriptions } from './schema/company-subscriptions.schema';
import { shouldSendRenewalNotice } from './subscription-rules';
import { SubscriptionsService } from './subscriptions.service';

/**
 * Each morning, and once when the backend starts: marks paid periods that
 * have ended as past due, and sends the renewal notices that are due (7, 3
 * and 1 days before). Running it again sends nothing twice.
 */
@Injectable()
export class BillingCron implements OnApplicationBootstrap {
  private readonly logger = new Logger(BillingCron.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
    private readonly subscriptions: SubscriptionsService,
  ) {}

  /** Runs straight after a deploy, without holding up startup. */
  onApplicationBootstrap() {
    setTimeout(() => {
      this.run().catch((error) =>
        this.logger.error(`Billing run at startup failed: ${error}`),
      );
    }, 30_000);
  }

  @Cron('0 8 * * *', { timeZone: 'Africa/Lagos' })
  async run() {
    const now = new Date();

    const lapsed = await this.db
      .update(companySubscriptions)
      .set({ status: 'past_due', updatedAt: now })
      .where(
        and(
          eq(companySubscriptions.status, 'active'),
          lt(companySubscriptions.currentPeriodEnd, now),
        ),
      )
      .returning({ companyId: companySubscriptions.companyId })
      .execute();
    for (const { companyId } of lapsed) {
      await this.cache.bumpCompanyVersion(companyId);
    }

    const open = await this.db
      .select()
      .from(companySubscriptions)
      .where(
        inArray(companySubscriptions.status, [
          'trialing',
          'active',
          'past_due',
        ]),
      )
      .execute();

    let sent = 0;
    for (const sub of open) {
      if (!shouldSendRenewalNotice(sub, now)) continue;
      try {
        if (await this.subscriptions.sendRenewalNotice(sub.companyId)) sent++;
      } catch (error) {
        this.logger.error(
          `Renewal notice failed for ${sub.companyId}: ${(error as Error).message}`,
        );
      }
    }
    this.logger.log(
      `Billing: ${lapsed.length} marked past due, ${sent} renewal notices sent`,
    );
  }
}
