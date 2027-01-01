import { InjectQueue } from '@nestjs/bullmq';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import type { Queue } from 'bullmq';
import { and, asc, eq, isNull, lt } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import { integrationConnections } from '../schema/integrations.schema';
import { integrationOutbox } from '../schema/salescenta.schema';
import { TrackJob } from 'src/common/jobs/track-job';

export const OUTBOX_QUEUE = 'integrationOutbox';
/** Tries before a change is marked as failed (about 2 hours with backoff). */
export const OUTBOX_ATTEMPTS = 8;

export type OutboxRow = typeof integrationOutbox.$inferSelect;

/**
 * Changes for other products. `add` writes inside the caller's transaction,
 * so the change and its message commit together; `dispatch` queues it once
 * committed; the sweeper sends anything whose dispatch never happened.
 */
@Injectable()
export class IntegrationOutbox {
  private readonly logger = new Logger(IntegrationOutbox.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    @InjectQueue(OUTBOX_QUEUE) private readonly queue: Queue,
  ) {}

  async add(
    tx: db,
    row: {
      companyId: string;
      provider: string;
      kind: string;
      employeeId?: string | null;
      payload: Record<string, unknown>;
    },
  ): Promise<string> {
    const [inserted] = await tx
      .insert(integrationOutbox)
      .values({
        companyId: row.companyId,
        provider: row.provider,
        kind: row.kind,
        employeeId: row.employeeId ?? null,
        payload: row.payload,
      })
      .returning({ id: integrationOutbox.id })
      .execute();
    return inserted.id;
  }

  /** Never throws: the sweeper picks up anything that didn't queue. */
  async dispatch(...ids: string[]) {
    for (const id of ids) {
      try {
        await this.queue.add(
          'deliver',
          { id },
          {
            jobId: `outbox-${id}`,
            attempts: OUTBOX_ATTEMPTS,
            backoff: { type: 'exponential', delay: 30_000 },
            // The row keeps the outcome; a finished job must not block the
            // sweeper from queueing the same row again.
            removeOnComplete: true,
            removeOnFail: true,
          },
        );
      } catch (error) {
        this.logger.warn(`Queueing outbox ${id} failed: ${String(error)}`);
      }
    }
  }

  async byId(id: string) {
    const [row] = await this.db
      .select()
      .from(integrationOutbox)
      .where(eq(integrationOutbox.id, id))
      .limit(1)
      .execute();
    return row ?? null;
  }

  async settle(
    id: string,
    outcome:
      | { status: 'sent'; result?: Record<string, unknown> }
      | { status: 'failed'; error: string; result?: Record<string, unknown> }
      | { status: 'pending'; error: string },
  ) {
    const row = await this.byId(id);
    if (!row) return;
    await this.db
      .update(integrationOutbox)
      .set({
        status: outcome.status,
        attempts: row.attempts + 1,
        lastError: outcome.status === 'sent' ? null : outcome.error,
        ...(outcome.status !== 'pending' && outcome.result
          ? { result: outcome.result }
          : {}),
        ...(outcome.status === 'sent' ? { sentAt: new Date() } : {}),
      })
      .where(eq(integrationOutbox.id, id))
      .execute();
  }

  /** Not sent yet for a reason retrying can't fix (not connected): no try used. */
  async wait(id: string, reason: string) {
    await this.db
      .update(integrationOutbox)
      .set({ lastError: reason })
      .where(eq(integrationOutbox.id, id))
      .execute();
  }

  /**
   * Every ten minutes: pending changes that should have gone by now. Only
   * for companies still connected, so a company that has disconnected
   * doesn't hold everyone else's changes up.
   */
  @Cron(CronExpression.EVERY_10_MINUTES)
  @TrackJob('salescenta-changes')
  async sweep() {
    const stale = await this.db
      .select({ id: integrationOutbox.id })
      .from(integrationOutbox)
      .innerJoin(
        integrationConnections,
        and(
          eq(integrationConnections.companyId, integrationOutbox.companyId),
          eq(integrationConnections.provider, integrationOutbox.provider),
          isNull(integrationConnections.userId),
          eq(integrationConnections.status, 'active'),
        ),
      )
      .where(
        and(
          eq(integrationOutbox.status, 'pending'),
          lt(integrationOutbox.createdAt, new Date(Date.now() - 2 * 60_000)),
        ),
      )
      .orderBy(asc(integrationOutbox.createdAt))
      .limit(200)
      .execute();
    await this.dispatch(...stale.map((r) => r.id));
    return stale.length;
  }
}
