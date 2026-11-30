import { Injectable } from '@nestjs/common';

import { fromHeader } from '../email/email-layout';
import { ResendProvider } from '../resend.provider';

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Plain paragraphs, like a personal email: no banner, no template. */
export function candidateMessageHtml(body: string) {
  const paragraphs = body
    .trim()
    .split(/\n{2,}/)
    .map(
      (p) =>
        `<p style="margin:0 0 14px;line-height:1.55">${escapeHtml(p).replace(/\n/g, '<br>')}</p>`,
    )
    .join('');
  return `<!doctype html><html><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;color:#1f2a2c;margin:0;padding:24px">${paragraphs}</body></html>`;
}

/**
 * A recruiter's message to a candidate, from CentaHR's address in the
 * recruiter's name, with replies going to the recruiter.
 */
@Injectable()
export class CandidateEmailService {
  constructor(private readonly resend: ResendProvider) {}

  async send(p: {
    to: string;
    subject: string;
    body: string;
    replyTo: string | null;
    senderName: string;
    companyName: string;
  }): Promise<string | null> {
    const { data, error } = await this.resend.client.emails.send({
      to: p.to,
      from: fromHeader(
        p.companyName ? `${p.senderName} at ${p.companyName}` : p.senderName,
        'noreply@centahr.com',
      ),
      ...(p.replyTo ? { replyTo: p.replyTo } : {}),
      subject: p.subject,
      html: candidateMessageHtml(p.body),
      text: p.body,
    });
    if (error) throw error;
    return data?.id ?? null;
  }
}
