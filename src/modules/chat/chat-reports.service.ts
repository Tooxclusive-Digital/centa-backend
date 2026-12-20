import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { PusherService } from 'src/modules/notification/services/pusher.service';

import { ChatAttachmentsService } from './chat-attachments.service';
import { ChatPeopleService, FORMER_COLLEAGUE } from './chat-people.service';
import { ChatService } from './chat.service';
import { chatMessageReports } from './schema/chat.schema';

/**
 * Reporting a message to HR. The report keeps a copy of the message: that
 * copy (with any files it carried), who sent it and who reported it is all
 * HR sees. Not the chat, not the messages around it, not even which chat it
 * was in.
 */
@Injectable()
export class ChatReportsService {
  private readonly logger = new Logger(ChatReportsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly chat: ChatService,
    private readonly people: ChatPeopleService,
    private readonly pusher: PusherService,
    private readonly attachments: ChatAttachmentsService,
  ) {}

  async report(user: User, messageId: string, reason?: string) {
    await this.people.assertCanChat(user);
    const message = await this.chat.visibleMessage(user, messageId);
    if (message.senderId === user.id) {
      throw new BadRequestException('You can’t report your own message.');
    }
    if (message.kind !== 'text' || message.deletedAt) {
      throw new BadRequestException('This message can’t be reported.');
    }

    const [created] = await this.db
      .insert(chatMessageReports)
      .values({
        companyId: user.companyId,
        messageId: message.id,
        reportedBy: user.id,
        reason: reason?.trim() || null,
        body: message.body,
        senderId: message.senderId,
        messageSentAt: message.createdAt,
        createdAt: new Date(),
      })
      .onConflictDoNothing()
      .returning({ id: chatMessageReports.id });

    // HR hears once per report; reporting again changes nothing.
    if (created) {
      try {
        await this.pusher.createNotification(
          user.companyId,
          'A chat message was reported',
          'chat_report',
        );
      } catch (error) {
        this.logger.warn(`Report notice failed: ${String(error)}`);
      }
    }
    return { reported: true };
  }

  async list(user: User, status: 'open' | 'resolved' | 'all' = 'open') {
    const rows = await this.db
      .select()
      .from(chatMessageReports)
      .where(
        and(
          eq(chatMessageReports.companyId, user.companyId),
          status === 'all' ? undefined : eq(chatMessageReports.status, status),
        ),
      )
      .orderBy(desc(chatMessageReports.createdAt))
      .limit(500);

    const ids = rows.flatMap((r) =>
      [r.senderId, r.reportedBy, r.resolvedBy].filter((id): id is string =>
        Boolean(id),
      ),
    );
    const profiles = await this.people.profiles(user.companyId, ids);
    // The reported message's own files, and no others.
    const files = await this.attachments.forReports(
      rows.map((r) => r.messageId),
    );
    const who = (id: string | null) => {
      const p = id ? profiles.get(id) : undefined;
      const base = p ?? { userId: id ?? '', ...FORMER_COLLEAGUE };
      return {
        userId: base.userId,
        name: base.name,
        avatarUrl: base.avatarUrl,
        jobRole: base.jobRole,
        employeeId: base.employeeId,
        active: base.active,
      };
    };

    return rows.map((r) => ({
      id: r.id,
      body: r.body,
      attachments: files.get(r.messageId) ?? [],
      reason: r.reason,
      status: r.status,
      messageSentAt: r.messageSentAt,
      reportedAt: r.createdAt,
      sender: who(r.senderId),
      reportedBy: who(r.reportedBy),
      resolvedBy: r.resolvedBy ? who(r.resolvedBy) : null,
      resolvedAt: r.resolvedAt,
    }));
  }

  async update(user: User, reportId: string, status: 'open' | 'resolved') {
    const resolved = status === 'resolved';
    const [row] = await this.db
      .update(chatMessageReports)
      .set({
        status,
        resolvedBy: resolved ? user.id : null,
        resolvedAt: resolved ? new Date() : null,
      })
      .where(
        and(
          eq(chatMessageReports.id, reportId),
          eq(chatMessageReports.companyId, user.companyId),
        ),
      )
      .returning({
        id: chatMessageReports.id,
        status: chatMessageReports.status,
      });
    if (!row) throw new NotFoundException('Report not found.');
    return row;
  }
}
