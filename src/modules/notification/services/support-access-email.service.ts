import { Injectable, Logger } from '@nestjs/common';

import { ResendProvider } from '../resend.provider';
import {
  supportAccessConsentHtml,
  supportAccessConsentSubject,
  supportAccessDecisionHtml,
  supportAccessDecisionSubject,
  type SupportAccessConsentProps,
  type SupportAccessDecisionProps,
} from '../templates/support-access.html';

/** Emails for support access: the request to the company, the answer to support. */
@Injectable()
export class SupportAccessEmailService {
  private readonly logger = new Logger(SupportAccessEmailService.name);

  constructor(private readonly resend: ResendProvider) {}

  async sendConsentRequest(to: string, props: SupportAccessConsentProps) {
    await this.send(
      to,
      supportAccessConsentSubject(props),
      supportAccessConsentHtml(props),
    );
  }

  async sendDecision(to: string, props: SupportAccessDecisionProps) {
    await this.send(
      to,
      supportAccessDecisionSubject(props),
      supportAccessDecisionHtml(props),
    );
  }

  private async send(to: string, subject: string, html: string) {
    const { error } = await this.resend.client.emails.send({
      to,
      from: 'CentaHR <noreply@centahr.com>',
      subject,
      html,
    });
    if (error) {
      this.logger.error('Support access email failed', error);
      throw new Error(error.message);
    }
  }
}
