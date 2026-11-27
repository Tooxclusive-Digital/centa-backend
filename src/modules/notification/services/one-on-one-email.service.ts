import { Injectable, Logger } from '@nestjs/common';

import { ResendProvider } from '../resend.provider';
import {
  oneOnOneHtml,
  oneOnOneSubject,
  type OneOnOneEmailProps,
} from '../templates/one-on-one.html';

/** Emails about one-to-ones, with a calendar invite when there's one to send. */
@Injectable()
export class OneOnOneEmailService {
  private readonly logger = new Logger(OneOnOneEmailService.name);

  constructor(private readonly resend: ResendProvider) {}

  async send(to: string, props: OneOnOneEmailProps, invite?: string) {
    const { error } = await this.resend.client.emails.send({
      to,
      from: 'CentaHR <noreply@centahr.com>',
      subject: oneOnOneSubject(props),
      html: oneOnOneHtml(props),
      ...(invite
        ? {
            attachments: [
              {
                filename: 'one-to-one.ics',
                content: Buffer.from(invite, 'utf8'),
                contentType: 'text/calendar; charset=utf-8; method=REQUEST',
              },
            ],
          }
        : {}),
    });
    if (error) {
      this.logger.error('One-to-one email failed', error);
      throw new Error(error.message);
    }
  }
}
