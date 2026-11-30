import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { and, eq, gt } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { CalendarSyncService } from 'src/modules/integrations/calendar/calendar-sync.service';
import type {
  CalendarEntry,
  CalendarSource,
  ExternalChange,
} from 'src/modules/integrations/calendar/calendar.types';
import { DEFAULT_TIME_ZONE } from 'src/modules/integrations/integration-keys';

import {
  applications,
  candidates,
  interviewInterviewers,
  interviews,
  job_postings,
} from '../schema';

const STAGES: Record<string, string> = {
  phone_screen: 'Phone screen',
  tech: 'Technical interview',
  onsite: 'Onsite interview',
  final: 'Final interview',
};

const MODES: Record<string, string> = {
  virtual: 'Video call',
  onsite: 'In person',
  phone: 'Phone call',
};

/**
 * An interview on the calendar of whoever scheduled it, with the candidate
 * and interviewers invited, and a Meet or Teams link for video interviews
 * (unless the scheduler pasted their own link).
 */
@Injectable()
export class InterviewCalendarSource implements CalendarSource, OnModuleInit {
  readonly kind = 'interview' as const;
  readonly feature = 'interviews' as const;

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly config: ConfigService,
    private readonly calendar: CalendarSyncService,
  ) {}

  onModuleInit() {
    this.calendar.register(this);
  }

  async entries(id: string): Promise<CalendarEntry[]> {
    const [row] = await this.db
      .select({
        interview: interviews,
        candidateName: candidates.fullName,
        candidateEmail: candidates.email,
        jobTitle: job_postings.title,
        companyId: job_postings.companyId,
      })
      .from(interviews)
      .innerJoin(applications, eq(applications.id, interviews.applicationId))
      .innerJoin(candidates, eq(candidates.id, applications.candidateId))
      .innerJoin(job_postings, eq(job_postings.id, applications.jobId))
      .where(eq(interviews.id, id))
      .limit(1)
      .execute();
    if (!row) return [];
    const { interview } = row;
    if (interview.status === 'cancelled' || !interview.scheduledBy) return [];

    const interviewers = await this.db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
      })
      .from(interviewInterviewers)
      .innerJoin(users, eq(users.id, interviewInterviewers.interviewerId))
      .where(eq(interviewInterviewers.interviewId, id))
      .execute();

    // A link the scheduler typed in themselves, not one a calendar made.
    const ours = new Set(
      (await this.calendar.linksFor('interview', id))
        .map((l) => l.meetingLink)
        .filter(Boolean),
    );
    const manualLink =
      interview.meetingLink && !ours.has(interview.meetingLink)
        ? interview.meetingLink
        : null;

    const stage = STAGES[interview.stage] ?? 'Interview';
    const mode = interview.mode ? MODES[interview.mode] : null;
    const start = new Date(interview.scheduledFor);
    const dashboard = this.config.get<string>('CLIENT_DASHBOARD_URL');
    return [
      {
        ownerUserId: interview.scheduledBy,
        companyId: row.companyId,
        title: `${stage}: ${row.candidateName} (${row.jobTitle})`,
        description: [
          `${stage} with ${row.candidateName} for ${row.jobTitle}.`,
          mode ? `Format: ${mode}.` : null,
          manualLink ? `Join: ${manualLink}` : null,
        ]
          .filter(Boolean)
          .join('\n'),
        timeZone: DEFAULT_TIME_ZONE,
        start,
        end: new Date(start.getTime() + interview.durationMins * 60_000),
        attendees: [
          { email: row.candidateEmail, name: row.candidateName },
          ...interviewers
            .filter((i) => i.id !== interview.scheduledBy && i.email)
            .map((i) => ({
              email: i.email,
              name: `${i.firstName ?? ''} ${i.lastName ?? ''}`.trim(),
            })),
        ],
        conference: interview.mode === 'virtual' && !manualLink,
        url: dashboard
          ? `${dashboard}/dashboard/recruitment/interviews`
          : undefined,
      },
    ];
  }

  async upcomingFor(userId: string) {
    const rows = await this.db
      .select({ id: interviews.id })
      .from(interviews)
      .where(
        and(
          eq(interviews.scheduledBy, userId),
          eq(interviews.status, 'scheduled'),
          gt(interviews.scheduledFor, new Date()),
        ),
      )
      .execute();
    return rows.map((r) => r.id);
  }

  async onExternalChange(id: string, change: ExternalChange) {
    if (change.kind === 'cancelled') {
      await this.db
        .update(interviews)
        .set({ status: 'cancelled', updatedAt: new Date() })
        .where(eq(interviews.id, id))
        .execute();
      return;
    }
    const minutes = Math.round(
      (change.end.getTime() - change.start.getTime()) / 60_000,
    );
    await this.db
      .update(interviews)
      .set({
        scheduledFor: change.start,
        ...(minutes > 0 && minutes <= 600 ? { durationMins: minutes } : {}),
        updatedAt: new Date(),
      })
      .where(eq(interviews.id, id))
      .execute();
  }
}
