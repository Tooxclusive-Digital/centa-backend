import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companies, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { CandidateEmailService } from 'src/modules/notification/services/candidate-email.service';

import { applications, candidates, job_postings } from '../schema';
import { candidateMessages } from './schema/candidate-messages.schema';

/**
 * Email to candidates from CentaHR. Sent in the recruiter's name from
 * CentaHR's address, with replies going to the recruiter's own inbox.
 */
@Injectable()
export class CandidateMessagesService {
  private readonly logger = new Logger(CandidateMessagesService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly email: CandidateEmailService,
    private readonly audit: AuditService,
  ) {}

  /** The candidate, if they applied to one of this company's jobs. */
  private async candidateFor(user: User, candidateId: string) {
    const [row] = await this.db
      .select({
        id: candidates.id,
        email: candidates.email,
        fullName: candidates.fullName,
        applicationId: applications.id,
      })
      .from(candidates)
      .innerJoin(applications, eq(applications.candidateId, candidates.id))
      .innerJoin(job_postings, eq(job_postings.id, applications.jobId))
      .where(
        and(
          eq(candidates.id, candidateId),
          eq(job_postings.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!row) throw new NotFoundException('Candidate not found');
    return row;
  }

  async list(user: User, candidateId: string) {
    await this.candidateFor(user, candidateId);
    return this.db
      .select({
        id: candidateMessages.id,
        subject: candidateMessages.subject,
        body: candidateMessages.body,
        toEmail: candidateMessages.toEmail,
        replyTo: candidateMessages.replyTo,
        status: candidateMessages.status,
        createdAt: candidateMessages.createdAt,
        sentByFirstName: users.firstName,
        sentByLastName: users.lastName,
      })
      .from(candidateMessages)
      .leftJoin(users, eq(users.id, candidateMessages.sentBy))
      .where(
        and(
          eq(candidateMessages.candidateId, candidateId),
          eq(candidateMessages.companyId, user.companyId),
        ),
      )
      .orderBy(desc(candidateMessages.createdAt))
      .limit(200)
      .execute();
  }

  async send(
    user: User,
    candidateId: string,
    p: { subject: string; body: string; applicationId?: string },
  ) {
    const candidate = await this.candidateFor(user, candidateId);
    const [sender] = await this.db
      .select({
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        companyName: companies.name,
      })
      .from(users)
      .innerJoin(companies, eq(companies.id, users.companyId))
      .where(eq(users.id, user.id))
      .limit(1)
      .execute();
    const senderName =
      `${sender?.firstName ?? ''} ${sender?.lastName ?? ''}`.trim() ||
      'Recruiting';

    let providerMessageId: string | null = null;
    let status: 'sent' | 'failed' = 'sent';
    try {
      providerMessageId = await this.email.send({
        to: candidate.email,
        subject: p.subject.trim(),
        body: p.body,
        replyTo: sender?.email ?? null,
        senderName,
        companyName: sender?.companyName ?? '',
      });
    } catch (error) {
      status = 'failed';
      this.logger.error(`Message to candidate ${candidateId} failed`, error);
    }

    const [saved] = await this.db
      .insert(candidateMessages)
      .values({
        companyId: user.companyId,
        candidateId,
        applicationId: p.applicationId ?? candidate.applicationId,
        sentBy: user.id,
        toEmail: candidate.email,
        replyTo: sender?.email ?? null,
        subject: p.subject.trim(),
        body: p.body,
        status,
        providerMessageId,
      })
      .returning()
      .execute();

    await this.audit.logAction({
      action: 'send',
      entity: 'candidate_message',
      entityId: saved.id,
      userId: user.id,
      details: `Emailed ${candidate.fullName}: ${p.subject.trim()}`,
      changes: { status },
    });

    if (status === 'failed') {
      throw new BadRequestException(
        "The email didn't send. It's saved here; please try again.",
      );
    }
    return saved;
  }
}
