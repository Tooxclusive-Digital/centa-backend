import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, inArray, isNull, ne, or, sql } from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  announcementComments,
  companyRolePermissions,
  employees,
  permissions,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { Permission } from 'src/modules/auth/permissions/permission-keys';
import { isLeaver } from 'src/modules/core/employees/employment-status';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';

import { ChatAttachmentsService } from './chat-attachments.service';
import { ChatPeopleService, FORMER_COLLEAGUE } from './chat-people.service';
import { ChatService } from './chat.service';
import {
  chatMessageReports,
  chatMessages,
  type ReportKind,
} from './schema/chat.schema';

/** HR, admins and super admins: the people who run the feed. */
export const HANDLES_REPORTS = [
  Permission.AnnouncementsManage,
  'company.manage',
];

/** Where a push about a report opens. App 2.0 has no reports screen; 2.1 follows `opens`. */
const REPORTS_SCREEN = '/screens/dashboard/notifications';

const NOTICE: Record<ReportKind, string> = {
  message: 'A chat message was reported',
  person: 'Someone was reported',
  comment: 'A comment was reported',
  post: 'A post was reported',
};

type NewReport = {
  kind: ReportKind;
  reason?: string;
  body: string;
  /** Who it's about. */
  aboutUserId: string | null;
  writtenAt?: Date | null;
  messageId?: string;
  commentId?: string;
  announcementId?: string;
};

/**
 * Reports to HR: a chat message, a comment, a post or a person. A report
 * keeps a copy of what was written: that copy (with any files a message
 * carried), who it's about and who reported it is all HR sees. Not the chat,
 * not the messages around it, not even which chat it was in.
 *
 * Someone in HR never sees a report about themselves, or who made it.
 */
@Injectable()
export class ChatReportsService {
  private readonly logger = new Logger(ChatReportsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly chat: ChatService,
    private readonly people: ChatPeopleService,
    private readonly pusher: PusherService,
    private readonly push: PushNotificationService,
    private readonly attachments: ChatAttachmentsService,
    private readonly audit: AuditService,
    private readonly cache: CacheService,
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
    return this.file(user, {
      kind: 'message',
      reason,
      body: message.body,
      aboutUserId: message.senderId,
      writtenAt: message.createdAt,
      messageId: message.id,
    });
  }

  async reportPerson(user: User, aboutUserId: string, rawReason: string) {
    if (aboutUserId === user.id) {
      throw new BadRequestException('You can’t report yourself.');
    }
    const reason = rawReason.trim();
    if (!reason) {
      throw new BadRequestException('Tell HR what happened.');
    }
    const profiles = await this.people.profiles(user.companyId, [aboutUserId]);
    if (!profiles.has(aboutUserId)) {
      throw new NotFoundException('Person not found.');
    }
    return this.file(user, { kind: 'person', reason, body: '', aboutUserId });
  }

  /**
   * Keeps the report and tells HR once; reporting the same thing again
   * changes nothing. `reviewers` is how many people can look at it: none, if
   * it's about the only person who could.
   */
  async file(user: User, report: NewReport) {
    if (user.impersonatedBy) {
      throw new ForbiddenException(
        'Reports can’t be made in a support session.',
      );
    }
    const [created] = await this.db
      .insert(chatMessageReports)
      .values({
        companyId: user.companyId,
        kind: report.kind,
        messageId: report.messageId ?? null,
        commentId: report.commentId ?? null,
        announcementId: report.announcementId ?? null,
        reportedBy: user.id,
        reason: report.reason?.trim() || null,
        body: report.body,
        senderId: report.aboutUserId,
        messageSentAt: report.writtenAt ?? null,
        createdAt: new Date(),
      })
      .onConflictDoNothing()
      .returning({ id: chatMessageReports.id });

    const handlers = await this.handlers(user.companyId);
    const reviewers = handlers.filter((h) => h.userId !== report.aboutUserId);
    if (created) {
      await this.tell(
        user.companyId,
        NOTICE[report.kind],
        reviewers.map((r) => r.employeeId),
        // The dashboard's bell is shared by everyone in HR, so when the
        // report is about one of them the others are told one by one.
        reviewers.length === handlers.length,
      );
    }
    return { reported: true, reviewers: reviewers.length };
  }

  private async tell(
    companyId: string,
    text: string,
    employeeIds: (string | null)[],
    onSharedBell: boolean,
  ) {
    const staff = employeeIds.filter((id): id is string => Boolean(id));
    try {
      if (onSharedBell) {
        await this.pusher.createNotification(companyId, text, 'chat_report');
      } else {
        for (const id of staff) {
          await this.pusher.createEmployeeNotification(
            companyId,
            id,
            text,
            'chat_report',
          );
        }
      }
      // With nobody to tell, this would go to the whole company.
      if (staff.length) {
        await this.push.createAndSendToCompany(
          companyId,
          {
            title: text,
            body: 'Open Reports to look at it.',
            type: 'message',
            route: REPORTS_SCREEN,
            data: { opens: 'reports' },
          },
          { employeeIds: staff },
        );
      }
    } catch (error) {
      this.logger.warn(`Report notice failed: ${String(error)}`);
    }
  }

  /** Everyone who still works here and can handle reports. */
  private async handlers(companyId: string) {
    const rows = await this.db
      .select({
        userId: users.id,
        employeeId: employees.id,
        status: employees.employmentStatus,
      })
      .from(users)
      .innerJoin(
        companyRolePermissions,
        eq(companyRolePermissions.companyRoleId, users.companyRoleId),
      )
      .innerJoin(
        permissions,
        eq(permissions.id, companyRolePermissions.permissionId),
      )
      .leftJoin(
        employees,
        and(
          eq(employees.userId, users.id),
          eq(employees.companyId, users.companyId),
        ),
      )
      .where(
        and(
          eq(users.companyId, companyId),
          inArray(permissions.key, HANDLES_REPORTS),
        ),
      )
      .groupBy(users.id, employees.id, employees.employmentStatus)
      .having(
        sql`count(distinct ${permissions.key}) = ${HANDLES_REPORTS.length}`,
      );
    return rows.filter((row) => !isLeaver(row.status));
  }

  /** This company's reports this person may see: none about themselves. */
  private visibleTo(user: User) {
    return and(
      eq(chatMessageReports.companyId, user.companyId),
      or(
        isNull(chatMessageReports.senderId),
        ne(chatMessageReports.senderId, user.id),
      ),
    );
  }

  async list(user: User, status: 'open' | 'resolved' | 'all' = 'open') {
    const rows = await this.db
      .select({
        report: chatMessageReports,
        messageDeletedAt: chatMessages.deletedAt,
      })
      .from(chatMessageReports)
      .leftJoin(chatMessages, eq(chatMessages.id, chatMessageReports.messageId))
      .where(
        and(
          this.visibleTo(user),
          status === 'all' ? undefined : eq(chatMessageReports.status, status),
        ),
      )
      .orderBy(desc(chatMessageReports.createdAt))
      .limit(500);

    const ids = rows.flatMap(({ report: r }) =>
      [r.senderId, r.reportedBy, r.resolvedBy].filter((id): id is string =>
        Boolean(id),
      ),
    );
    const profiles = await this.people.profiles(user.companyId, ids);
    // The reported message's own files, and no others.
    const files = await this.attachments.forReports(
      rows
        .map(({ report: r }) => r.messageId)
        .filter((id): id is string => Boolean(id)),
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

    return rows.map(({ report: r, messageDeletedAt }) => ({
      id: r.id,
      kind: r.kind,
      body: r.body,
      attachments: (r.messageId && files.get(r.messageId)) || [],
      reason: r.reason,
      status: r.status,
      messageSentAt: r.messageSentAt,
      reportedAt: r.createdAt,
      // The post it's on, or the post itself, while it's still there.
      announcementId: r.announcementId,
      /** What was reported has gone, whoever took it down. */
      removed:
        (r.kind === 'message' && Boolean(messageDeletedAt)) ||
        (r.kind === 'comment' && !r.commentId) ||
        (r.kind === 'post' && !r.announcementId),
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
      .where(and(eq(chatMessageReports.id, reportId), this.visibleTo(user)))
      .returning({
        id: chatMessageReports.id,
        status: chatMessageReports.status,
      });
    if (!row) throw new NotFoundException('Report not found.');
    return row;
  }

  /** Takes a reported message or comment down for everyone. HR keeps the copy. */
  async removeContent(user: User, reportId: string) {
    const [report] = await this.db
      .select()
      .from(chatMessageReports)
      .where(and(eq(chatMessageReports.id, reportId), this.visibleTo(user)));
    if (!report) throw new NotFoundException('Report not found.');

    if (report.kind === 'message' && report.messageId) {
      await this.chat.removeReported(user.companyId, report.messageId);
    } else if (report.kind === 'comment') {
      if (report.commentId) {
        await this.db
          .delete(announcementComments)
          .where(eq(announcementComments.id, report.commentId));
        await this.cache.bumpCompanyVersion(user.companyId);
      }
    } else {
      throw new BadRequestException(
        'Only a message or a comment can be removed from here.',
      );
    }
    await this.audit.logAction({
      action: 'delete',
      entity: report.kind === 'message' ? 'chat_message' : 'comment',
      entityId: report.messageId ?? report.commentId ?? reportId,
      userId: user.id,
      details: `Removed a reported ${report.kind}`,
    });
    return { removed: true };
  }
}
