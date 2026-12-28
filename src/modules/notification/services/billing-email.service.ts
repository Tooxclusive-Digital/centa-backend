import { Injectable } from '@nestjs/common';
import { ResendProvider } from '../resend.provider';
import {
  billingReceiptHtml,
  cardDeclinedHtml,
  type BillingReceiptProps,
  type CardDeclinedProps,
} from '../templates/billing-emails.html';

/** Receipts, and the note that a card was turned down. */
@Injectable()
export class BillingEmailService {
  constructor(private readonly resend: ResendProvider) {}

  sendReceipt(to: string, props: BillingReceiptProps) {
    return this.send(
      to,
      props.replyTo,
      `Your CentaHR receipt ${props.receiptNumber}`,
      billingReceiptHtml(props),
    );
  }

  sendCardDeclined(to: string, props: CardDeclinedProps) {
    return this.send(
      to,
      props.replyTo,
      'Your CentaHR payment didn’t go through',
      cardDeclinedHtml(props),
    );
  }

  private async send(
    to: string,
    replyTo: string,
    subject: string,
    html: string,
  ) {
    const { error } = await this.resend.client.emails.send({
      to,
      from: 'CentaHR Billing <noreply@centahr.com>',
      replyTo,
      subject,
      html,
    });
    if (error) throw new Error(error.message);
  }
}
