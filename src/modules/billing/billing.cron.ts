import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { and, eq, inArray, lt, lte, sql } from 'drizzle-orm';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { CacheService } from 'src/common/cache/cache.service';
import { jobsEnabled } from 'src/common/jobs/run-jobs';
import { BillingPaymentsService } from './payments.service';
import { billingAccounts } from './schema/billing-payments.schema';
import { companySubscriptions } from './schema/company-subscriptions.schema';
import { shouldSendRenewalNotice } from './subscription-rules';
import { SubscriptionsService } from './subscriptions.service';
import { TrackJob } from 'src/common/jobs/track-job';

/**
 * Each morning, and once when the backend starts: makes the changes of plan
 * that have come due, charges saved cards for the periods that end today,
 * marks the ones that ended unpaid as past due, and sends the renewal
 * notices that are due (7, 3 and 1 days before). Running it again charges
 * and sends nothing twice.
 */
@Injectable()
export class BillingCron implements OnApplicationBootstrap {
  private readonly logger = new Logger(BillingCron.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
    private readonly subscriptions: SubscriptionsService,
    private readonly payments: BillingPaymentsService,
  ) {}

  /**
   * Runs straight after a deploy, without holding up startup. Not where jobs
   * are off, such as a development machine on the shared database.
   */
  onApplicationBootstrap() {
    if (!jobsEnabled()) return;
    setTimeout(() => {
      this.run().catch((error) =>
        this.logger.error(`Billing run at startup failed: ${error}`),
      );
    }, 30_000);
  }

  /** Every hour: payments that Paystack's messages didn't tell us about. */
  @Cron('15 * * * *')
  @TrackJob('billing-payments')
  async catchUp() {
    await this.payments.catchUp();
  }

  @Cron('0 8 * * *', { timeZone: 'Africa/Lagos' })
  @TrackJob('billing')
  async run() {
    const now = new Date();
    // Answers we're still waiting for come first, so nothing's charged twice.
    await this.payments.catchUp(now);
    const changed = await this.makeDueChanges(now);
    const charged = await this.payments.chargeWhatIsDue(now);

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
      .select({
        sub: companySubscriptions,
        autoPay: billingAccounts.autoPay,
      })
      .from(companySubscriptions)
      .leftJoin(
        billingAccounts,
        eq(billingAccounts.companyId, companySubscriptions.companyId),
      )
      .where(
        inArray(companySubscriptions.status, [
          'trialing',
          'active',
          'past_due',
        ]),
      )
      .execute();

    let sent = 0;
    for (const { sub, autoPay } of open) {
      if (!shouldSendRenewalNotice(sub, now, autoPay === true)) continue;
      try {
        if (await this.subscriptions.sendRenewalNotice(sub.companyId)) sent++;
      } catch (error) {
        this.logger.error(
          `Renewal notice failed for ${sub.companyId}: ${(error as Error).message}`,
        );
      }
    }
    this.logger.log(
      `Billing: ${changed} changes of plan, ${charged} cards tried, ${lapsed.length} marked past due, ${sent} renewal notices sent`,
    );
  }

  /**
   * Saves the changes whose day has come. Reading a subscription already
   * takes them into account (withDueChange); this tidies the rows.
   */
  private async makeDueChanges(now: Date) {
    const sub = companySubscriptions;
    const changed = await this.db
      .update(sub)
      .set({
        planId: sql`coalesce(${sub.nextPlanId}, ${sub.planId})`,
        billingCycle: sql`coalesce(${sub.nextBillingCycle}, ${sub.billingCycle})`,
        // Unless the new period is paid for, this was the old plan's.
        periodValueNGN: sql`case when ${sub.currentPeriodStart} >= ${sub.nextChangeAt} then ${sub.periodValueNGN} end`,
        nextPlanId: null,
        nextBillingCycle: null,
        nextChangeAt: null,
        nextChangeReason: null,
        updatedAt: now,
      })
      .where(lte(sub.nextChangeAt, now))
      .returning({ companyId: sub.companyId })
      .execute();
    for (const { companyId } of changed) {
      await this.cache.bumpCompanyVersion(companyId);
    }
    return changed.length;
  }
}
