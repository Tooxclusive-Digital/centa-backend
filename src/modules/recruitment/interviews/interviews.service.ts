import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { and, desc, eq, inArray } from 'drizzle-orm';
import {
  interviews,
  interviewInterviewers,
  interview_scores,
  scorecard_criteria,
  scorecard_templates,
  interviewEmailTemplates,
  applications,
  job_postings,
  candidates,
} from '../schema';
import { companies, companyLocations, users } from 'src/drizzle/schema';
import { assertOwn, assertOwnOrShared } from 'src/common/records/own-records';
import type { User } from 'src/common/types/user.type';
import { ScheduleInterviewDto } from './dto/schedule-interview.dto';
import { FeedbackScoreDto } from './dto/feedback-score.dto';
import { AuditService } from 'src/modules/audit/audit.service';
import {
  assertOwnApplication,
  assertOwnInterview,
} from '../applications/own-application';
import { CalendarSyncService } from 'src/modules/integrations/calendar/calendar-sync.service';
import { AttendanceSettingsService } from 'src/modules/time/settings/attendance-settings.service';
import { CandidateMessagesService } from '../candidates/candidate-messages.service';
import {
  fillTemplate,
  interviewEmailValues,
  templateText,
} from './interview-email';

@Injectable()
export class InterviewsService {
  private readonly logger = new Logger(InterviewsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
    private readonly calendar: CalendarSyncService,
    private readonly messages: CandidateMessagesService,
    private readonly timeZones: AttendanceSettingsService,
  ) {}

  /**
   * Puts the interview on the scheduler's connected calendar (inviting the
   * candidate and interviewers, with a video link for virtual interviews)
   * and keeps the link it made. Without a connected calendar, the link
   * typed into the form is used as it is.
   */
  private async putOnCalendar(interviewId: string) {
    let result: Awaited<ReturnType<CalendarSyncService['sync']>>;
    try {
      result = await this.calendar.sync('interview', interviewId);
    } catch {
      await this.calendar.enqueue('interview', interviewId, 30_000);
      return { result: 'failed' as const, provider: null };
    }
    const outcome = result.outcomes[0];
    if (outcome?.result === 'failed' && !outcome.reconnect) {
      await this.calendar.enqueue('interview', interviewId, 30_000);
    }
    if (outcome?.result === 'synced' && outcome.meetingLink) {
      const [link] = await this.calendar.linksFor('interview', interviewId);
      await this.db
        .update(interviews)
        .set({
          meetingLink: outcome.meetingLink,
          eventId: link?.externalEventId ?? null,
        })
        .where(eq(interviews.id, interviewId))
        .execute();
    }
    return {
      result: outcome?.result ?? ('skipped' as const),
      provider: outcome?.provider ?? null,
    };
  }

  /**
   * Puts it on the calendar, then tells the candidate: a calendar sends its
   * own invite, so the email only goes when none did.
   */
  private async bookedWith(
    interviewId: string,
    user: User,
    tellCandidate: boolean,
  ) {
    const calendar = await this.putOnCalendar(interviewId);
    const [interview] = await this.db
      .select()
      .from(interviews)
      .where(eq(interviews.id, interviewId))
      .limit(1)
      .execute();
    const candidateTold =
      calendar.result === 'synced'
        ? ('calendar' as const)
        : tellCandidate
          ? await this.emailCandidate(interview, user)
          : ('no' as const);
    return { ...interview, calendar, candidateTold };
  }

  /**
   * Sends the template chosen for the interview. It's kept with the
   * candidate's other messages, and a failure there never undoes a booking.
   */
  private async emailCandidate(
    interview: typeof interviews.$inferSelect,
    user: User,
  ): Promise<'email' | 'failed' | 'no'> {
    if (!interview.emailTemplateId) return 'no';
    try {
      const [[template], [row], [recruiter], [office], timeZone] =
        await Promise.all([
          this.db
            .select()
            .from(interviewEmailTemplates)
            .where(eq(interviewEmailTemplates.id, interview.emailTemplateId))
            .limit(1),
          this.db
            .select({
              candidateId: candidates.id,
              candidateName: candidates.fullName,
              jobTitle: job_postings.title,
              companyName: companies.name,
            })
            .from(applications)
            .innerJoin(candidates, eq(candidates.id, applications.candidateId))
            .innerJoin(job_postings, eq(job_postings.id, applications.jobId))
            .innerJoin(companies, eq(companies.id, job_postings.companyId))
            .where(eq(applications.id, interview.applicationId))
            .limit(1),
          this.db
            .select({ firstName: users.firstName, lastName: users.lastName })
            .from(users)
            .where(eq(users.id, user.id))
            .limit(1),
          this.db
            .select({
              street: companyLocations.street,
              city: companyLocations.city,
              state: companyLocations.state,
            })
            .from(companyLocations)
            .where(eq(companyLocations.companyId, user.companyId))
            .orderBy(desc(companyLocations.isPrimary))
            .limit(1),
          this.timeZones.getCompanyTimeZone(user.companyId),
        ]);
      if (!template || !row) return 'no';

      const values = interviewEmailValues({
        ...row,
        recruiterName:
          `${recruiter?.firstName ?? ''} ${recruiter?.lastName ?? ''}`.trim() ||
          row.companyName,
        stage: interview.stage,
        mode: interview.mode,
        scheduledFor: interview.scheduledFor,
        timeZone,
        meetingLink: interview.meetingLink,
        // Only an address someone could find.
        address: office?.street
          ? [office.street, office.city, office.state]
              .filter(Boolean)
              .join(', ')
          : null,
      });
      await this.messages.send(user, row.candidateId, {
        subject: fillTemplate(template.subject, values).slice(0, 255),
        body: fillTemplate(templateText(template.body), values),
        applicationId: interview.applicationId,
      });
      return 'email';
    } catch (error) {
      this.logger.error(`Interview email for ${interview.id} failed`, error);
      return 'failed';
    }
  }

  /** Who's interviewing, and the scorecard and email they were given. */
  private async assertOwnPanel(dto: ScheduleInterviewDto, companyId: string) {
    await assertOwn(
      this.db,
      users,
      dto.interviewerIds,
      companyId,
      'Interviewer',
    );
    await assertOwnOrShared(
      this.db,
      scorecard_templates,
      dto.scorecardTemplateId,
      companyId,
      'Scorecard',
    );
    await assertOwnOrShared(
      this.db,
      interviewEmailTemplates,
      dto.emailTemplateId,
      companyId,
      'Email template',
    );
  }

  async scheduleInterview(dto: ScheduleInterviewDto, user: User) {
    await assertOwnApplication(this.db, dto.applicationId, user.companyId);
    await this.assertOwnPanel(dto, user.companyId);
    const [interview] = await this.db
      .insert(interviews)
      .values({
        applicationId: dto.applicationId,
        scheduledFor: new Date(dto.scheduledFor),
        durationMins: dto.durationMins,
        stage: dto.stage,
        meetingLink: dto.meetingLink?.trim() || null,
        mode: dto.mode,
        emailTemplateId: dto.emailTemplateId,
        scheduledBy: user.id,
      })
      .returning();

    const assignments = dto.interviewerIds.map((id) => ({
      interviewId: interview.id,
      interviewerId: id,
      scorecardTemplateId: dto.scorecardTemplateId, // Optional scorecard template
    }));

    await this.db.insert(interviewInterviewers).values(assignments);

    return this.bookedWith(interview.id, user, true);
  }

  async rescheduleInterview(
    interviewId: string,
    dto: ScheduleInterviewDto,
    user: User,
  ) {
    const [existing] = await this.db
      .select()
      .from(interviews)
      .where(eq(interviews.id, interviewId))
      .limit(1)
      .execute();
    if (!existing) throw new NotFoundException('Interview not found');
    await assertOwnApplication(this.db, existing.applicationId, user.companyId);
    await this.assertOwnPanel(dto, user.companyId);

    // A link made by a calendar stays; one typed in replaces the old one.
    const calendarLinks = new Set(
      (await this.calendar.linksFor('interview', interviewId))
        .map((l) => l.meetingLink)
        .filter(Boolean),
    );
    const typed = dto.meetingLink?.trim() || null;
    const meetingLink =
      typed && !calendarLinks.has(typed)
        ? typed
        : calendarLinks.has(existing.meetingLink ?? '')
          ? existing.meetingLink
          : typed;

    const [interview] = await this.db
      .update(interviews)
      .set({
        scheduledFor: new Date(dto.scheduledFor),
        durationMins: dto.durationMins,
        stage: dto.stage,
        meetingLink,
        mode: dto.mode,
        emailTemplateId: dto.emailTemplateId ?? existing.emailTemplateId,
        // Stays on the calendar it's on; set for interviews from before.
        scheduledBy: existing.scheduledBy ?? user.id,
        updatedAt: new Date(),
      })
      .where(eq(interviews.id, interviewId))
      .returning();

    // Clear existing interviewers and reassign
    await this.db
      .delete(interviewInterviewers)
      .where(eq(interviewInterviewers.interviewId, interviewId));

    const assignments = dto.interviewerIds.map((id) => ({
      interviewId: interview.id,
      interviewerId: id,
      scorecardTemplateId: dto.scorecardTemplateId, // Optional scorecard template
    }));

    await this.db.insert(interviewInterviewers).values(assignments);

    // Swapping an interviewer isn't news to the candidate.
    const changed =
      existing.scheduledFor.getTime() !== interview.scheduledFor.getTime() ||
      existing.mode !== interview.mode ||
      existing.meetingLink !== interview.meetingLink;
    return this.bookedWith(
      interview.id,
      user,
      changed && !!dto.emailTemplateId,
    );
  }

  async findAllInterviews(companyId: string) {
    const allInterviews = await this.db
      .select({
        interview: interviews,
        application: applications,
        job: job_postings,
        candidate: candidates,
      })
      .from(interviews)
      .innerJoin(applications, eq(interviews.applicationId, applications.id))
      .innerJoin(job_postings, eq(applications.jobId, job_postings.id))
      .innerJoin(candidates, eq(applications.candidateId, candidates.id))
      .where(eq(job_postings.companyId, companyId));

    if (allInterviews.length === 0) return [];

    const results = await Promise.all(
      allInterviews.map(async ({ interview, candidate }) => {
        // 1. Get interviewer assignments (with scorecardTemplateId)
        const interviewers = await this.db
          .select({
            interviewerId: interviewInterviewers.interviewerId,
            scorecardTemplateId: interviewInterviewers.scorecardTemplateId,
          })
          .from(interviewInterviewers)
          .where(eq(interviewInterviewers.interviewId, interview.id));

        // 2. Collect unique template IDs
        const templateIds = [
          ...new Set(
            interviewers.map((i) => i.scorecardTemplateId).filter(Boolean),
          ),
        ];

        // 3. Fetch criteria across all templates used in this interview
        const criteria =
          templateIds.length > 0
            ? await this.db
                .select({
                  id: scorecard_criteria.id,
                  label: scorecard_criteria.label,
                  description: scorecard_criteria.description,
                  maxScore: scorecard_criteria.maxScore,
                  order: scorecard_criteria.order,
                  templateId: scorecard_criteria.templateId,
                })
                .from(scorecard_criteria)
                .where(
                  inArray(
                    scorecard_criteria.templateId,
                    templateIds.filter((id): id is string => id !== null),
                  ),
                )
            : [];

        return {
          id: interview.id,
          applicationId: interview.applicationId,
          scheduledFor: interview.scheduledFor,
          durationMins: interview.durationMins,
          stage: interview.stage,
          mode: interview.mode,
          meetingLink: interview.meetingLink,
          candidateName: candidate.fullName,
          interviewers,
          scorecardCriteria: criteria, // or group by templateId if needed
        };
      }),
    );

    return results;
  }

  async getInterviewDetails(interviewId: string, companyId: string) {
    await assertOwnInterview(this.db, interviewId, companyId);
    const [interview] = await this.db
      .select()
      .from(interviews)
      .where(eq(interviews.id, interviewId));

    if (!interview) throw new NotFoundException('Interview not found');

    // 1. Get all interviewers (with scorecardTemplateId)
    const interviewers = await this.db
      .select()
      .from(interviewInterviewers)
      .where(eq(interviewInterviewers.interviewId, interviewId));

    // 2. Get unique scorecardTemplateIds
    const templateIds = [
      ...new Set(
        interviewers.map((i) => i.scorecardTemplateId).filter(Boolean),
      ),
    ];

    // 3. Get all criteria grouped by templateId
    const criteria = await this.db
      .select()
      .from(scorecard_criteria)
      .where(
        inArray(
          scorecard_criteria.templateId,
          templateIds.filter((id): id is string => id !== null),
        ),
      );

    // 4. Group criteria by templateId
    const criteriaByTemplate: Record<string, any[]> = {};
    for (const c of criteria) {
      if (!criteriaByTemplate[c.templateId]) {
        criteriaByTemplate[c.templateId] = [];
      }
      criteriaByTemplate[c.templateId].push(c);
    }

    return {
      ...interview,
      interviewers,
      scorecardCriteria: criteriaByTemplate, // { templateId1: [...], templateId2: [...] }
    };
  }

  async listInterviewsForApplication(applicationId: string, companyId: string) {
    await assertOwnApplication(this.db, applicationId, companyId);
    return this.db
      .select()
      .from(interviews)
      .where(eq(interviews.applicationId, applicationId))
      .orderBy(interviews.scheduledFor);
  }

  async listInterviewerFeedback(interviewId: string, companyId: string) {
    await assertOwnInterview(this.db, interviewId, companyId);
    const scores = await this.db
      .select({
        id: interview_scores.id,
        interviewId: interview_scores.interviewId,
        criterionId: interview_scores.criterionId,
        score: interview_scores.score,
        comment: interview_scores.comment,
        submittedBy: interview_scores.submittedBy,
      })
      .from(interview_scores)
      .where(eq(interview_scores.interviewId, interviewId));

    const grouped = {} as Record<
      string,
      {
        scores: typeof scores;
        average: number;
      }
    >;

    let globalTotal = 0;
    let globalCount = 0;

    for (const score of scores) {
      const key = score.submittedBy;
      if (key == null) continue;

      if (!grouped[key]) {
        grouped[key] = {
          scores: [],
          average: 0,
        };
      }

      grouped[key].scores.push(score);

      // Track for overall average
      if (typeof score.score === 'number') {
        globalTotal += score.score;
        globalCount += 1;
      }
    }

    // Compute per-interviewer averages
    for (const key in grouped) {
      const values = grouped[key].scores.map((s) => s.score).filter(Boolean);
      const total = values.reduce((a, b) => a + b, 0);
      const average = values.length > 0 ? total / values.length : 0;
      grouped[key].average = Number(average.toFixed(2));
    }

    const overallAverage =
      globalCount > 0 ? Number((globalTotal / globalCount).toFixed(2)) : 0;

    return {
      feedback: grouped,
      overallAverage,
    };
  }

  async upsertInterviewFeedback(
    interviewId: string,
    scores: FeedbackScoreDto[],
    user: User,
  ) {
    await assertOwnInterview(this.db, interviewId, user.companyId);
    const submittedBy = user.id;

    for (const s of scores) {
      const existing = await this.db
        .select()
        .from(interview_scores)
        .where(
          and(
            eq(interview_scores.interviewId, interviewId),
            eq(interview_scores.criterionId, s.criterionId),
            eq(interview_scores.submittedBy, submittedBy),
          ),
        )
        .limit(1);

      if (existing.length > 0) {
        // UPDATE
        await this.db
          .update(interview_scores)
          .set({
            score: s.score,
            comment: s.comment,
          })
          .where(
            and(
              eq(interview_scores.interviewId, interviewId),
              eq(interview_scores.criterionId, s.criterionId),
              eq(interview_scores.submittedBy, submittedBy),
            ),
          );
      } else {
        // INSERT
        await this.db.insert(interview_scores).values({
          interviewId,
          criterionId: s.criterionId,
          score: s.score,
          comment: s.comment,
          submittedBy,
        });
      }
    }

    // Log the upsert operation
    await this.auditService.logAction({
      action: 'upsert',
      entity: 'interview_feedback',
      entityId: interviewId,
      userId: submittedBy,
      details: `Upserted feedback for interview ${interviewId}`,
      changes: {
        interviewId,
        scores: scores.map((s) => ({
          criterionId: s.criterionId,
          score: s.score,
          comment: s.comment,
        })),
      },
    });

    return { success: true };
  }
}
