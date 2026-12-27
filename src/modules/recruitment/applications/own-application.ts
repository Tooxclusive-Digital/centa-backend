import { NotFoundException } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';

import type { db } from 'src/drizzle/types/drizzle';

import {
  applications,
  interviews,
  job_postings,
  pipeline_stages,
} from '../schema';

/*
 * Applications and interviews don't hold a company themselves: the job does.
 * Another company's are simply not found.
 */

export async function assertOwnJob(db: db, jobId: string, companyId: string) {
  const [row] = await db
    .select({ id: job_postings.id })
    .from(job_postings)
    .where(
      and(eq(job_postings.id, jobId), eq(job_postings.companyId, companyId)),
    )
    .limit(1)
    .execute();
  if (!row) throw new NotFoundException('Job not found');
}

export async function assertOwnApplication(
  db: db,
  applicationId: string,
  companyId: string,
) {
  const [row] = await db
    .select({ id: applications.id })
    .from(applications)
    .innerJoin(job_postings, eq(job_postings.id, applications.jobId))
    .where(
      and(
        eq(applications.id, applicationId),
        eq(job_postings.companyId, companyId),
      ),
    )
    .limit(1)
    .execute();
  if (!row) throw new NotFoundException('Application not found');
}

/** A stage in this application's own pipeline, which belongs to its job. */
export async function assertStageOf(
  db: db,
  applicationId: string,
  stageId: string,
) {
  const [row] = await db
    .select({ id: pipeline_stages.id })
    .from(pipeline_stages)
    .innerJoin(applications, eq(applications.jobId, pipeline_stages.jobId))
    .where(
      and(eq(pipeline_stages.id, stageId), eq(applications.id, applicationId)),
    )
    .limit(1)
    .execute();
  if (!row) throw new NotFoundException('Stage not found');
}

export async function assertOwnInterview(
  db: db,
  interviewId: string,
  companyId: string,
) {
  const [row] = await db
    .select({ id: interviews.id })
    .from(interviews)
    .innerJoin(applications, eq(applications.id, interviews.applicationId))
    .innerJoin(job_postings, eq(job_postings.id, applications.jobId))
    .where(
      and(
        eq(interviews.id, interviewId),
        eq(job_postings.companyId, companyId),
      ),
    )
    .limit(1)
    .execute();
  if (!row) throw new NotFoundException('Interview not found');
}
