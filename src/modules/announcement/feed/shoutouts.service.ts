import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, gte, sql } from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { assertDecent } from 'src/common/text/offensive-words';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { CURRENT_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';
import { FeedbackService } from 'src/modules/performance/feedback/feedback.service';
import { feedbackViewers } from 'src/modules/performance/feedback/schema/performance-feedback-viewers.schema';
import { performanceFeedback } from 'src/modules/performance/feedback/schema/performance-feedback.schema';

import {
  ANNOUNCEMENT_SCREEN,
  AnnouncementService,
} from '../announcement.service';
import { announcements, companyValues } from '../schema/announcements.schema';
import { CompanyValuesService } from './company-values.service';
import type { GiveShoutoutDto } from './dto/feed.dto';
import { FeedSettingsService } from './feed-settings.service';
import { escapeHtml, paragraphs, preview } from './html';

/** Enough to thank everyone who earned it, not enough to flood the feed. */
export const SHOUTOUTS_PER_DAY = 10;

const CATEGORY = 'Shoutouts';

/**
 * Thanking a colleague in front of everyone. A shoutout is a feed post that
 * anyone can react to and comment on, and praise in the person's feedback,
 * which they and their manager see, so it counts in their review.
 */
@Injectable()
export class ShoutoutsService {
  private readonly logger = new Logger(ShoutoutsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly announcements: AnnouncementService,
    private readonly feedSettings: FeedSettingsService,
    private readonly values: CompanyValuesService,
    private readonly feedback: FeedbackService,
    private readonly scope: TeamScopeService,
    private readonly push: PushNotificationService,
    private readonly pusher: PusherService,
    private readonly audit: AuditService,
    private readonly cache: CacheService,
  ) {}

  async give(dto: GiveShoutoutDto, user: User) {
    const { companyId } = user;
    const settings = await this.feedSettings.get(companyId);
    if (!settings.shoutouts) {
      throw new ForbiddenException(
        'Shoutouts are turned off for your company.',
      );
    }

    const message = dto.message.trim();
    if (!message) throw new BadRequestException('Write a message.');
    assertDecent(message);

    const me = await this.scope.employeeIdOf(user);
    if (dto.recipientId === me) {
      throw new BadRequestException('A shoutout is for someone else.');
    }

    const [recipient] = await this.db
      .select({
        id: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
        managerId: employees.managerId,
        employmentStatus: employees.employmentStatus,
      })
      .from(employees)
      .where(
        and(
          eq(employees.id, dto.recipientId),
          eq(employees.companyId, companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!recipient) throw new NotFoundException('Employee not found.');
    if (
      !(CURRENT_EMPLOYMENT_STATUSES as readonly string[]).includes(
        recipient.employmentStatus ?? '',
      )
    ) {
      throw new BadRequestException('They’ve left the company.');
    }

    const value = dto.valueId
      ? await this.values.findActive(companyId, dto.valueId)
      : null;

    const [{ given }] = await this.db
      .select({ given: sql<number>`count(*)::int` })
      .from(announcements)
      .where(
        and(
          eq(announcements.companyId, companyId),
          eq(announcements.kind, 'shoutout'),
          eq(announcements.createdBy, user.id),
          gte(announcements.createdAt, sql`date_trunc('day', now())`),
        ),
      )
      .execute();
    if (given >= SHOUTOUTS_PER_DAY) {
      throw new BadRequestException(
        `You can give ${SHOUTOUTS_PER_DAY} shoutouts a day. Try again tomorrow.`,
      );
    }

    // In their feedback it reads like any other praise: from their manager,
    // to their manager, or from a colleague.
    const lines = await this.scope.allLines(companyId);
    const mine = lines.find((line) => line.id === me);
    const type =
      me && recipient.managerId === me
        ? 'manager_to_employee'
        : mine?.managerId && mine.managerId === recipient.id
          ? 'employee_to_manager'
          : 'peer';
    const viewerIds = await this.feedback.resolveViewerIds(
      'person_managers',
      recipient.id,
    );
    const categoryId = await this.announcements.findOrCreateCategory(
      companyId,
      CATEGORY,
    );

    const recipientName = `${recipient.firstName} ${recipient.lastName}`;
    const title = (
      value
        ? `🙌 Shoutout to ${recipientName} · ${value.name}`
        : `🙌 Shoutout to ${recipientName}`
    ).slice(0, 255);
    const body =
      paragraphs(message) +
      (value ? `<p>🏅 <strong>${escapeHtml(value.name)}</strong></p>` : '');

    const post = await this.db.transaction(async (tx) => {
      const [praise] = await tx
        .insert(performanceFeedback)
        .values({
          companyId,
          senderId: user.id,
          recipientId: recipient.id,
          type,
          isAnonymous: false,
          body: message,
          kind: 'praise',
        })
        .returning({ id: performanceFeedback.id })
        .execute();
      if (viewerIds.length) {
        await tx
          .insert(feedbackViewers)
          .values(
            viewerIds.map((userId) => ({ feedbackId: praise.id, userId })),
          )
          .execute();
      }

      const [created] = await tx
        .insert(announcements)
        .values({
          title,
          body,
          createdBy: user.id,
          companyId,
          categoryId,
          isPublished: true,
          publishedAt: new Date(),
          link: '',
          image: '',
          kind: 'shoutout',
          subjectEmployeeId: recipient.id,
          valueId: value?.id ?? null,
          feedbackId: praise.id,
        })
        .returning({ id: announcements.id })
        .execute();
      return created;
    });

    await this.audit.logAction({
      action: 'create',
      entity: 'shoutout',
      entityId: post.id,
      userId: user.id,
      details: `Shoutout to ${recipientName}`,
      changes: { recipientId: recipient.id, valueId: value?.id ?? null },
    });
    await this.cache.bumpCompanyVersion(companyId);

    const senderName = await this.nameOfUser(user.id);
    await this.notify(companyId, post.id, {
      sender: senderName,
      senderEmployeeId: me,
      recipient,
      text: preview(message),
    });

    const [item] = await this.announcements.feedItems(
      companyId,
      eq(announcements.id, post.id),
      { limit: 1, offset: 0 },
    );
    return item;
  }

  /** The person who gave it can take it back; so can whoever runs the feed. */
  async remove(id: string, user: User) {
    const [post] = await this.db
      .select({ kind: announcements.kind, createdBy: announcements.createdBy })
      .from(announcements)
      .where(
        and(
          eq(announcements.id, id),
          eq(announcements.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!post || post.kind !== 'shoutout') {
      throw new NotFoundException('Shoutout not found.');
    }
    const moderates = user.permissions?.includes('announcements.manage');
    if (post.createdBy !== user.id && !moderates) {
      throw new ForbiddenException(
        'Only the person who gave a shoutout, or HR, can remove it.',
      );
    }
    return this.announcements.remove(id, user);
  }

  /**
   * What someone has been thanked for: how many shoutouts, how many name
   * each value, and the latest few. Shoutouts are public, so anyone in the
   * company can see this.
   */
  async receivedBy(employeeId: string, user: User) {
    const [person] = await this.db
      .select({ id: employees.id })
      .from(employees)
      .where(
        and(
          eq(employees.id, employeeId),
          eq(employees.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!person) throw new NotFoundException('Employee not found.');

    const isTheirs = and(
      eq(announcements.companyId, user.companyId),
      eq(announcements.kind, 'shoutout'),
      eq(announcements.subjectEmployeeId, employeeId),
    );

    const [counts, recent] = await Promise.all([
      this.db
        .select({
          valueId: announcements.valueId,
          name: companyValues.name,
          count: sql<number>`count(*)::int`,
        })
        .from(announcements)
        .leftJoin(companyValues, eq(companyValues.id, announcements.valueId))
        .where(isTheirs)
        .groupBy(announcements.valueId, companyValues.name)
        .execute(),
      this.announcements.feedItems(user.companyId, isTheirs, {
        limit: 5,
        offset: 0,
      }),
    ]);

    return {
      total: counts.reduce((sum, row) => sum + row.count, 0),
      byValue: counts
        .filter((row) => row.valueId)
        .map((row) => ({ id: row.valueId!, name: row.name!, count: row.count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
      recent,
    };
  }

  private async nameOfUser(userId: string) {
    const [row] = await this.db
      .select({ firstName: users.firstName, lastName: users.lastName })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)
      .execute();
    return {
      first: row?.firstName || 'Someone',
      full: row ? `${row.firstName} ${row.lastName}`.trim() : 'Someone',
    };
  }

  /** The person, on the bell and by push, and their manager by push. */
  private async notify(
    companyId: string,
    postId: string,
    input: {
      sender: { first: string; full: string };
      senderEmployeeId: string | null;
      recipient: { id: string; firstName: string; managerId: string | null };
      text: string;
    },
  ) {
    const { sender, recipient, text } = input;
    const opens = { route: ANNOUNCEMENT_SCREEN, data: { id: postId } };
    try {
      await this.pusher.createEmployeeNotification(
        companyId,
        recipient.id,
        `${sender.full} gave you a shoutout`,
        'shoutout',
      );
      await this.push.createAndSendToEmployee(recipient.id, {
        title: '🙌 You got a shoutout',
        body: `${sender.full}: ${text}`,
        type: 'message',
        ...opens,
      });
    } catch (error) {
      this.logger.error(`Shoutout notice to ${recipient.id} failed`, error);
    }

    // Their manager hears about it, unless they gave it.
    if (recipient.managerId && recipient.managerId !== input.senderEmployeeId) {
      try {
        await this.push.createAndSendToEmployee(recipient.managerId, {
          title: `🙌 ${sender.first} gave ${recipient.firstName} a shoutout`,
          body: text,
          type: 'message',
          ...opens,
        });
      } catch (error) {
        this.logger.error(
          `Shoutout notice to manager ${recipient.managerId} failed`,
          error,
        );
      }
    }
  }
}
