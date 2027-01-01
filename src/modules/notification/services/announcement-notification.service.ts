// src/modules/notification/announcement-notification.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ResendProvider } from '../resend.provider';
import { announcementHtml } from '../templates/announcement.html';
import {
  assessmentReminderHtml,
  assessmentReminderSubject,
} from '../templates/assessment-reminder.html';
import { fromHeader } from '../email/email-layout';

export interface AnnouncementPayload {
  toEmail: string;
  subject: string;
  firstName: string;
  title: string;
  body: string;
  publishedAt?: string;
  expiresAt?: string;
  companyName: string;
  meta?: Record<string, any>;
}

/**
 * One email covers every review a person has to finish. Upcoming reminders are
 * all in one cycle, so the cycle and due date sit on the payload; overdue ones
 * can span cycles, so there each review carries its own.
 */
export interface AssessmentReminderPayload {
  toEmail: string;
  firstName: string;
  companyName: string;
  cycleName?: string;
  dueDate?: string;
  assessments: {
    assessmentId: string;
    employeeName: string;
    type: string;
    cycleName?: string;
    dueDate?: string;
  }[];
  meta?: Record<string, any>;
}

@Injectable()
export class AnnouncementNotificationService {
  private readonly logger = new Logger(AnnouncementNotificationService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly resend: ResendProvider,
  ) {}

  // ---------------------------------------------------------------------------
  // Announcement
  // ---------------------------------------------------------------------------
  async sendNewAnnouncement(payload: AnnouncementPayload) {
    const base = this.config.get<string>('EMPLOYEE_PORTAL_URL') || '';
    const url = `${base}/ess/announcement/${payload.meta?.announcementId || ''}`;

    try {
      const { error } = await this.resend.client.emails.send({
        to: payload.toEmail,
        from: fromHeader(
          payload.companyName || 'Announcements',
          'noreply@centahr.com',
        ),
        subject: payload.subject,
        html: announcementHtml({
          firstName: payload.firstName,
          title: payload.title,
          body: payload.body,
          publishedAt: payload.publishedAt,
          expiresAt: payload.expiresAt,
          companyName: payload.companyName,
          url,
        }),
      });

      if (error) throw error;
    } catch (error) {
      this.logger.error('sendNewAnnouncement failed', error);
      // Rethrow so the queue retries: swallowing here marked rate-limited
      // (429) jobs as successful and silently dropped the email.
      throw error;
    }
  }

  // ---------------------------------------------------------------------------
  // ✅ Assessment Reminder
  // ---------------------------------------------------------------------------
  async sendAssessmentReminder(payload: AssessmentReminderPayload) {
    const base = this.config.get<string>('EMPLOYEE_PORTAL_URL') || '';
    const overdue = payload.meta?.bucket === 'overdue';
    const reviews = payload.assessments.map((a) => {
      const isSelf = a.type === 'self';
      return {
        employeeName: a.employeeName ?? '',
        cycleName: a.cycleName ?? payload.cycleName ?? '',
        dueDate: a.dueDate ?? payload.dueDate,
        isSelf,
        // A manager's side of a review has its own page.
        url: `${base}/ess/performance/reviews/${isSelf ? '' : 'team/'}${a.assessmentId}`,
      };
    });

    try {
      const { error } = await this.resend.client.emails.send({
        to: payload.toEmail,
        from: fromHeader(
          payload.companyName || 'Performance Team',
          'noreply@centahr.com',
        ),
        subject: assessmentReminderSubject(reviews, overdue),
        html: assessmentReminderHtml({
          firstName: payload.firstName ?? '',
          companyName: payload.companyName,
          overdue,
          reviews,
        }),
      });

      if (error) throw error;
    } catch (error) {
      this.logger.error('sendAssessmentReminder failed', error);
      // Rethrow so the queue retries rate-limited/transient failures.
      throw error;
    }
  }
}
