import { Injectable, Logger } from '@nestjs/common';
import { ResendProvider } from '../resend.provider';
import {
  subscriptionRenewalHtml,
  whenDue,
  type SubscriptionRenewalHtmlProps,
} from '../templates/subscription-renewal.html';

/** Sends the renewal notice: what's due, and the bank details to pay by transfer. */
@Injectable()
export class SubscriptionRenewalEmailService {
  private readonly logger = new Logger(SubscriptionRenewalEmailService.name);

  constructor(private readonly resend: ResendProvider) {}

  async send(to: string, props: SubscriptionRenewalHtmlProps) {
    const when = whenDue(props.daysLeft, props.dueOn);
    const subject = props.trial
      ? `Your CentaHR trial ${props.daysLeft < 0 ? 'ended' : 'ends'} ${when}`
      : `Your CentaHR subscription ${props.daysLeft < 0 ? 'was due' : 'is due'} ${when}`;
    const { error } = await this.resend.client.emails.send({
      to,
      from: 'CentaHR Billing <noreply@centahr.com>',
      replyTo: props.replyTo,
      subject,
      html: subscriptionRenewalHtml(props),
    });
    if (error) {
      this.logger.error('Renewal notice failed', error);
      throw new Error(error.message);
    }
  }
}
