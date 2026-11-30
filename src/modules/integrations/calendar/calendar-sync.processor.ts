import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';

import type { CalendarSourceKind } from '../integration-keys';
import {
  CALENDAR_SYNC_QUEUE,
  CalendarSyncService,
} from './calendar-sync.service';

@Processor(CALENDAR_SYNC_QUEUE, { concurrency: 4 })
export class CalendarSyncProcessor extends WorkerHost {
  private readonly logger = new Logger(CalendarSyncProcessor.name);

  constructor(private readonly calendar: CalendarSyncService) {
    super();
  }

  async process(job: Job) {
    if (job.name === 'check') {
      return this.calendar.checkConnection(job.data.connectionId as string);
    }
    if (job.name === 'sync') {
      const { kind, sourceId } = job.data as {
        kind: CalendarSourceKind;
        sourceId: string;
      };
      const result = await this.calendar.sync(kind, sourceId);
      const failed = result.outcomes.filter((o) => o.result === 'failed');
      // A calendar that needs reconnecting won't come back by retrying.
      const retryable = failed.filter((o) => !o.reconnect);
      if (retryable.length) {
        throw new Error(
          `Calendar sync for ${kind} ${sourceId} failed: ${retryable
            .map((o) => o.error)
            .join('; ')}`,
        );
      }
      return result;
    }
    this.logger.warn(`Unknown calendar job ${job.name}`);
    return null;
  }
}
