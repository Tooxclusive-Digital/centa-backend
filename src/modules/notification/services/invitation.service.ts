import { Injectable, Logger } from '@nestjs/common';
import { ResendProvider } from '../resend.provider';
import { invitationHtml } from '../templates/invitation.html';
import { fromHeader } from '../email/email-layout';

@Injectable()
export class InvitationService {
  private readonly logger = new Logger(InvitationService.name);

  constructor(private readonly resend: ResendProvider) {}

  async sendInvitationEmail(
    email: string,
    name: string,
    companyName: string,
    role: string,
    url: string,
    /** They already have an account: tell them the role, link to sign in. */
    signInOnly = false,
  ) {
    try {
      const { error } = await this.resend.client.emails.send({
        to: email,
        // was noreply@centa.africa — consolidated onto the verified domain
        from: fromHeader(
          signInOnly
            ? `Your role is now ${role}`
            : `Invitation to Join as ${role}`,
          'noreply@centahr.com',
        ),
        subject: signInOnly
          ? `Your role at ${companyName} is now ${role}`
          : `Invitation to Join ${companyName} as ${role}`,
        html: invitationHtml({
          name,
          companyName,
          role,
          verifyLink: url,
          signInOnly,
        }),
      });

      if (error) throw error;
    } catch (error) {
      this.logger.error('sendInvitationEmail failed', error);
      throw error;
    }
  }
}
