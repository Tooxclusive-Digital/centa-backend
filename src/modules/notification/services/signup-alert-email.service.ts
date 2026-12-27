import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { SignupSource } from 'src/modules/auth/services/signup-source';
import { ResendProvider } from '../resend.provider';
import {
  signupAlertHtml,
  signupAlertSubject,
} from '../templates/signup-alert.html';

const formatWhen = (date: Date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

/**
 * Tells CentaHR (NOTIFY_EMAIL_TO, as for the contact form) that a company
 * has signed up. Never throws: a failed alert mustn't fail a sign-up.
 */
@Injectable()
export class SignupAlertEmailService {
  private readonly logger = new Logger(SignupAlertEmailService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly resend: ResendProvider,
  ) {}

  async send(signup: {
    companyName: string;
    domain: string;
    country: string;
    firstName: string;
    lastName: string;
    email: string;
    /** Which ad or link brought them, when the sign-up page said. */
    cameFrom?: Pick<SignupSource, 'source' | 'campaign' | 'page'> | null;
    at?: Date;
  }): Promise<boolean> {
    const to = this.config.get<string>('NOTIFY_EMAIL_TO');
    if (!to) {
      this.logger.warn('NOTIFY_EMAIL_TO is not configured; no sign-up alert');
      return false;
    }

    const admin = this.config.get<string>('ADMIN_URL');
    const props = {
      companyName: signup.companyName,
      domain: signup.domain,
      country: signup.country,
      name: `${signup.firstName} ${signup.lastName}`.trim(),
      email: signup.email,
      source: signup.cameFrom?.source,
      campaign: signup.cameFrom?.campaign ?? undefined,
      page: signup.cameFrom?.page ?? undefined,
      when: formatWhen(signup.at ?? new Date()),
      adminUrl: admin && /^https?:\/\//i.test(admin) ? admin : undefined,
    };

    try {
      const { error } = await this.resend.client.emails.send({
        to,
        from: 'CentaHR <noreply@centahr.com>',
        replyTo: signup.email,
        subject: signupAlertSubject(props),
        html: signupAlertHtml(props),
      });
      if (error) throw error;
      return true;
    } catch (error) {
      this.logger.error('Sign-up alert failed', error);
      return false;
    }
  }
}
