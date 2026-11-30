import { Processor, WorkerHost } from '@nestjs/bullmq';
import type { Job } from 'bullmq';

import { OUTBOX_QUEUE } from './outbox.service';
import { SalesCentaService } from './salescenta.service';

/** Sends each queued change to the product it's for. */
@Processor(OUTBOX_QUEUE, { concurrency: 4 })
export class IntegrationOutboxProcessor extends WorkerHost {
  constructor(private readonly salescenta: SalesCentaService) {
    super();
  }

  async process(job: Job<{ id: string }>) {
    if (job.name === 'deliver') {
      // Only SalesCenta uses the outbox so far; deliver() skips other rows.
      return this.salescenta.deliver(job.data.id);
    }
  }
}
