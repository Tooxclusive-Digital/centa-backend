import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { CreateAnnouncementDto } from './dto/create-announcement.dto';
import { UpdateAnnouncementDto } from './dto/update-announcement.dto';
import { assertOwn } from 'src/common/records/own-records';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from '../audit/audit.service';
import {
  ANNOUNCEMENT_KINDS,
  type AnnouncementKind,
  CELEBRATION_KINDS,
  announcementCategories,
  announcementComments,
  announcementReactions,
  announcements,
  companyValues,
} from './schema/announcements.schema';
import {
  type SQL,
  and,
  desc,
  eq,
  inArray,
  isNotNull,
  isNull,
  or,
  sql,
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { CommentService } from './comment.service';
import { ReactionService } from './reaction.service';
import { AwsService } from 'src/common/aws/aws.service';
import {
  companies,
  companyLocations,
  companyRoles,
  departments,
  employees,
  jobRoles,
  users,
} from 'src/drizzle/schema';
import { performanceFeedback } from 'src/modules/performance/feedback/schema/performance-feedback.schema';
import { CacheService } from 'src/common/cache/cache.service';
import { SlackNotificationsService } from 'src/modules/integrations/slack/slack-notifications.service';
import { PushNotificationService } from '../notification/services/push-notification.service';
import { format } from 'date-fns';
import { stripHtml } from 'string-strip-html'; // or write a quick regex
import { CURRENT_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';

/**
 * Which posts a reader sees. People who manage announcements see them all;
 * everyone else sees posts for the whole company, their department and
 * their office.
 */
type Audience =
  | { all: true }
  | { all: false; departmentId: string | null; locationId: string | null };

/** The kinds a `kind` query asks for: a comma-separated list. */
export function parseKinds(value?: string): AnnouncementKind[] | undefined {
  if (!value) return undefined;
  const kinds = value
    .split(',')
    .map((kind) => kind.trim())
    .filter((kind): kind is AnnouncementKind =>
      (ANNOUNCEMENT_KINDS as readonly string[]).includes(kind),
    );
  return kinds.length ? [...new Set(kinds)].sort() : undefined;
}

const isCelebration = (kind: string) =>
  (CELEBRATION_KINDS as readonly string[]).includes(kind);

/** Where a post's push opens in the app. 2.0 has this screen too. */
export const ANNOUNCEMENT_SCREEN =
  '/screens/dashboard/announcements/announcement-detail';

@Injectable()
export class AnnouncementService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
    private readonly commentService: CommentService,
    private readonly reactionService: ReactionService,
    private readonly awsService: AwsService,
    private readonly cache: CacheService,
    private readonly push: PushNotificationService,
    @InjectQueue('emailQueue') private readonly emailQueue: Queue,
    private readonly slack: SlackNotificationsService,
  ) {}

  private tags(companyId: string) {
    return [
      `company:${companyId}:announcements`,
      `company:${companyId}:announcements:feed`,
      `company:${companyId}:announcements:meta`,
    ];
  }

  /**
   * Resolve a category by name for a company, creating it if absent.
   *
   * Used by system-generated announcements (e.g. birthdays) which have no
   * human picking a category from the UI.
   */
  async findOrCreateCategory(companyId: string, name: string) {
    const [existing] = await this.db
      .select({ id: announcementCategories.id })
      .from(announcementCategories)
      .where(
        and(
          eq(announcementCategories.companyId, companyId),
          eq(announcementCategories.name, name),
        ),
      )
      .limit(1)
      .execute();

    if (existing) return existing.id;

    const [created] = await this.db
      .insert(announcementCategories)
      .values({ companyId, name })
      .returning({ id: announcementCategories.id })
      .execute();

    return created.id;
  }

  /**
   * Queue the announcement email to every employee in the company.
   *
   * Shared by author-created and system-created announcements so both reach
   * staff the same way. Delivery honours EMAIL_TEST_REDIRECT at the transport
   * level, so a test run never contacts real recipients.
   */
  async queueAnnouncementEmails(input: {
    companyId: string;
    announcementId: string;
    title: string;
    body: string;
    publishedAt?: Date | null;
    /** Limit to one department; omit for the whole company. */
    departmentId?: string | null;
    /** Limit to one office; omit for every office. */
    locationId?: string | null;
  }) {
    const recipients = await this.db
      .select({
        id: employees.id,
        email: employees.email,
        firstName: employees.firstName,
      })
      .from(employees)
      .where(
        and(
          eq(employees.companyId, input.companyId),
          // Leavers keep their record (and email) for history; they must
          // not keep receiving company announcements.
          inArray(employees.employmentStatus, [...CURRENT_EMPLOYMENT_STATUSES]),
          isNotNull(employees.email),
          input.departmentId
            ? eq(employees.departmentId, input.departmentId)
            : undefined,
          input.locationId
            ? eq(employees.locationId, input.locationId)
            : undefined,
        ),
      )
      .execute();

    if (!recipients.length) return 0;

    const [company] = await this.db
      .select({ name: companies.name })
      .from(companies)
      .where(eq(companies.id, input.companyId))
      .execute();

    const companyName = company?.name || 'Your Company';
    const publishedAtFormatted = input.publishedAt
      ? format(input.publishedAt, 'PPP')
      : undefined;

    const plainBody = stripHtml(input.body).result;
    const preview =
      plainBody.length > 200 ? plainBody.slice(0, 200) + '…' : plainBody;

    const chunkSize = 500;
    for (let i = 0; i < recipients.length; i += chunkSize) {
      const chunk = recipients.slice(i, i + chunkSize);

      await this.emailQueue.addBulk(
        chunk.map((r) => ({
          name: 'sendAnnouncement',
          data: {
            toEmail: r.email,
            subject: `New company announcement: ${input.title}`,
            firstName: r.firstName || 'there',
            title: input.title,
            body: preview,
            publishedAt: publishedAtFormatted,
            companyName,
            meta: { announcementId: input.announcementId },
          },
          opts: {
            attempts: 3,
            // Without backoff a retry re-hits the same rate limit instantly.
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: true,
            removeOnFail: false,
          },
        })),
      );
    }

    return recipients.length;
  }

  /**
   * Create an announcement generated by the system rather than a person.
   *
   * Behaves like an author-created announcement: posted to the feed (where it
   * can be commented on and reacted to), pushed in-app, and emailed to every
   * employee in the company, unless the caller turns those off.
   *
   * A celebration (a kind, a person and a day) is posted once: a second
   * call for the same one returns null.
   */
  async createSystemAnnouncement(input: {
    companyId: string;
    createdBy: string;
    title: string;
    body: string;
    categoryName: string;
    kind?: AnnouncementKind;
    subjectEmployeeId?: string;
    /** The day a celebration is for, as YYYY-MM-DD. */
    celebratedOn?: string;
    /**
     * Skips creation if an announcement with this title already exists.
     * Defaults to on, except for celebrations, which are kept to one each.
     */
    dedupeByTitle?: boolean;
    expiresAt?: Date | null;
    pushTitle?: string;
    pushBody?: string;
    /**
     * Restrict the in-app push to these employees. Omit to notify everyone in
     * the company with a registered device.
     */
    pushEmployeeIds?: string[];
    /** Suppress the in-app push entirely (dry runs / previews). */
    skipPush?: boolean;
    /** Don't email everyone. Celebrations live in the feed, not inboxes. */
    skipEmail?: boolean;
  }) {
    if (input.dedupeByTitle ?? !input.celebratedOn) {
      const [existing] = await this.db
        .select({ id: announcements.id })
        .from(announcements)
        .where(
          and(
            eq(announcements.companyId, input.companyId),
            eq(announcements.title, input.title),
          ),
        )
        .limit(1)
        .execute();

      if (existing) return null;
    }

    const categoryId = await this.findOrCreateCategory(
      input.companyId,
      input.categoryName,
    );

    const [created] = await this.db
      .insert(announcements)
      .values({
        title: input.title,
        body: input.body,
        createdBy: input.createdBy,
        companyId: input.companyId,
        categoryId,
        isPublished: true,
        publishedAt: new Date(),
        expiresAt: input.expiresAt ?? null,
        link: '',
        image: '',
        kind: input.kind ?? 'announcement',
        subjectEmployeeId: input.subjectEmployeeId ?? null,
        celebratedOn: input.celebratedOn ?? null,
      })
      // A celebration already posted (one per kind, person and day).
      .onConflictDoNothing()
      .returning()
      .execute();

    if (!created) return null;

    if (!input.skipPush) {
      try {
        await this.push.createAndSendToCompany(
          input.companyId,
          {
            title: input.pushTitle ?? 'New Announcement',
            body: input.pushBody ?? created.title,
            type: 'message',
            data: { id: created.id },
            route: ANNOUNCEMENT_SCREEN,
          },
          input.pushEmployeeIds?.length
            ? { employeeIds: input.pushEmployeeIds }
            : undefined,
        );
      } catch {
        // push failure must not roll back the announcement itself
      }
    }

    if (!input.skipEmail) {
      try {
        await this.queueAnnouncementEmails({
          companyId: input.companyId,
          announcementId: created.id,
          title: created.title,
          body: created.body,
          publishedAt: created.publishedAt,
        });
      } catch {
        // email failure must not roll back the announcement itself
      }
    }

    await this.cache.bumpCompanyVersion(input.companyId);

    void this.slack.announcement(input.companyId, {
      id: created.id,
      title: created.title,
      body: created.body,
    });

    return created;
  }

  /** Its category, and the department or office it's for. */
  private async assertOwnAudience(
    dto: { categoryId?: string; departmentId?: string; locationId?: string },
    companyId: string,
  ) {
    await assertOwn(
      this.db,
      announcementCategories,
      dto.categoryId,
      companyId,
      'Category',
    );
    await assertOwn(
      this.db,
      departments,
      dto.departmentId,
      companyId,
      'Department',
    );
    await assertOwn(
      this.db,
      companyLocations,
      dto.locationId,
      companyId,
      'Office',
    );
  }

  async create(dto: CreateAnnouncementDto, user: User) {
    await this.assertOwnAudience(dto, user.companyId);

    const created = await this.db.transaction(async (tx) => {
      const [existingAnnouncement] = await tx
        .select()
        .from(announcements)
        .where(
          and(
            eq(announcements.companyId, user.companyId),
            eq(announcements.title, dto.title),
          ),
        )
        .limit(1)
        .execute();

      if (existingAnnouncement) {
        throw new BadRequestException(
          'Announcement with this title already exists',
        );
      }

      let image = dto.image;

      if (image?.startsWith('data:image')) {
        const fileName = `receipt-${Date.now()}.jpg`;
        image = await this.awsService.uploadImageToS3(
          user.companyId,
          fileName,
          image,
        );
      }

      const [newAnnouncement] = await tx
        .insert(announcements)
        .values({
          title: dto.title,
          body: dto.body,
          createdBy: user.id,
          createdAt: new Date(),
          companyId: user.companyId,
          image,
          link: dto.link || '',
          departmentId: dto.departmentId || null,
          locationId: dto.locationId || null,
          publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : null,
          isPublished: true,
          categoryId: dto.categoryId,
        })
        .returning()
        .execute();

      await this.auditService.logAction({
        action: 'create',
        entity: 'announcement',
        entityId: newAnnouncement.id,
        userId: user.id,
        details: `Created announcement with title: ${newAnnouncement.title}`,
        changes: {
          title: newAnnouncement.title,
          body: newAnnouncement.body,
          publishedAt: newAnnouncement.publishedAt,
        },
      });

      // A post for one department or office is pushed only to its people.
      // An empty list would mean everyone, so nobody there means no push.
      const targeted = !!(dto.departmentId || dto.locationId);
      const pushTo = targeted
        ? await this.employeesIn(user.companyId, {
            departmentId: dto.departmentId || null,
            locationId: dto.locationId || null,
          })
        : undefined;
      if (!pushTo || pushTo.length) {
        await this.push.createAndSendToCompany(
          user.companyId,
          {
            title: 'New Announcement',
            body: newAnnouncement.title,
            type: 'message',
            data: { id: newAnnouncement.id },
            route: ANNOUNCEMENT_SCREEN,
          },
          pushTo ? { employeeIds: pushTo } : undefined,
        );
      }

      // Invalidate all announcement-related caches for this company
      await this.cache.bumpCompanyVersion(user.companyId);

      // Fan-out announcement emails. Shares one implementation with
      // system-generated announcements so the recipient rule (active staff
      // only) cannot drift between the two paths.
      if (newAnnouncement) {
        await this.queueAnnouncementEmails({
          companyId: user.companyId,
          announcementId: newAnnouncement.id,
          title: newAnnouncement.title,
          body: newAnnouncement.body,
          publishedAt: newAnnouncement.publishedAt,
          departmentId: dto.departmentId || null,
          locationId: dto.locationId || null,
        });
      }

      return newAnnouncement;
    });

    // Also in the company's Slack channel, once it's saved and live.
    if (!created.publishedAt || created.publishedAt <= new Date()) {
      void this.slack.announcement(user.companyId, {
        id: created.id,
        title: created.title,
        body: created.body,
      });
    }
    return created;
  }

  /** The people of one department and/or office who are still employed. */
  private async employeesIn(
    companyId: string,
    where: { departmentId: string | null; locationId: string | null },
  ) {
    const rows = await this.db
      .select({ id: employees.id })
      .from(employees)
      .where(
        and(
          eq(employees.companyId, companyId),
          inArray(employees.employmentStatus, [...CURRENT_EMPLOYMENT_STATUSES]),
          where.departmentId
            ? eq(employees.departmentId, where.departmentId)
            : undefined,
          where.locationId
            ? eq(employees.locationId, where.locationId)
            : undefined,
        ),
      )
      .execute();
    return rows.map((row) => row.id);
  }

  private async audienceOf(user: User): Promise<Audience> {
    if (user.permissions?.includes('announcements.manage')) {
      return { all: true };
    }
    const [me] = await this.db
      .select({
        departmentId: employees.departmentId,
        locationId: employees.locationId,
      })
      .from(employees)
      .where(
        and(
          eq(employees.userId, user.id),
          eq(employees.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    return {
      all: false,
      departmentId: me?.departmentId ?? null,
      locationId: me?.locationId ?? null,
    };
  }

  private audienceWhere(audience: Audience): SQL | undefined {
    if (audience.all) return undefined;
    return and(
      audience.departmentId
        ? or(
            isNull(announcements.departmentId),
            eq(announcements.departmentId, audience.departmentId),
          )
        : isNull(announcements.departmentId),
      audience.locationId
        ? or(
            isNull(announcements.locationId),
            eq(announcements.locationId, audience.locationId),
          )
        : isNull(announcements.locationId),
    );
  }

  private audienceKey(audience: Audience) {
    return audience.all
      ? 'aud:all'
      : `aud:${audience.departmentId ?? '-'}:${audience.locationId ?? '-'}`;
  }

  private canSee(
    audience: Audience,
    post: { departmentId: string | null; locationId: string | null },
  ) {
    if (audience.all) return true;
    return (
      (!post.departmentId || post.departmentId === audience.departmentId) &&
      (!post.locationId || post.locationId === audience.locationId)
    );
  }

  /**
   * Feed posts with what each needs to be shown: who it's about, the value a
   * shoutout names, reactions and comment counts. Celebrations are signed by
   * the company, not by the HR account the system posted them with.
   */
  async feedItems(
    companyId: string,
    where: SQL | undefined,
    page: { limit: number; offset: number },
  ) {
    // Who a post is about. The query joins no other employee row, so the
    // table itself serves; the author is a user, and so is the subject's photo.
    const subject = employees;
    const subjectUser = alias(users, 'subject_user');

    const rows = await this.db
      .select({
        id: announcements.id,
        kind: announcements.kind,
        title: announcements.title,
        body: announcements.body,
        image: announcements.image,
        publishedAt: announcements.publishedAt,
        celebratedOn: announcements.celebratedOn,
        category: announcementCategories.name,
        categoryId: announcements.categoryId,
        createdBy:
          sql<string>`CONCAT(${users.firstName}, ' ', ${users.lastName})`.as(
            'createdBy',
          ),
        createdById: announcements.createdBy,
        role: companyRoles.name,
        avatarUrl: users.avatar,
        companyName: companies.name,
        companyLogo: companies.logo_url,
        subjectId: subject.id,
        subjectFirstName: subject.firstName,
        subjectLastName: subject.lastName,
        subjectStartDate: subject.employmentStartDate,
        subjectAvatar: subjectUser.avatar,
        subjectJobTitle: jobRoles.title,
        subjectDepartment: departments.name,
        valueId: companyValues.id,
        valueName: companyValues.name,
      })
      .from(announcements)
      .innerJoin(users, eq(announcements.createdBy, users.id))
      .innerJoin(companyRoles, eq(users.companyRoleId, companyRoles.id))
      .innerJoin(companies, eq(companies.id, announcements.companyId))
      .leftJoin(
        announcementCategories,
        eq(announcements.categoryId, announcementCategories.id),
      )
      .leftJoin(subject, eq(subject.id, announcements.subjectEmployeeId))
      .leftJoin(subjectUser, eq(subjectUser.id, subject.userId))
      .leftJoin(jobRoles, eq(jobRoles.id, subject.jobRoleId))
      .leftJoin(departments, eq(departments.id, subject.departmentId))
      .leftJoin(companyValues, eq(companyValues.id, announcements.valueId))
      .where(and(eq(announcements.companyId, companyId), where))
      .orderBy(desc(announcements.publishedAt), desc(announcements.id))
      .limit(page.limit)
      .offset(page.offset)
      .execute();

    const ids = rows.map((row) => row.id);
    if (!ids.length) return [];

    const [reactionCount, commentCount] = await Promise.all([
      this.db
        .select({
          announcementId: announcementReactions.announcementId,
          reactionType: announcementReactions.reactionType,
          count: sql<number>`COUNT(*)`.as('count'),
        })
        .from(announcementReactions)
        .where(inArray(announcementReactions.announcementId, ids))
        .groupBy(
          announcementReactions.announcementId,
          announcementReactions.reactionType,
        )
        .execute(),
      this.db
        .select({
          announcementId: announcementComments.announcementId,
          count: sql<number>`COUNT(*)`.as('count'),
        })
        .from(announcementComments)
        .where(inArray(announcementComments.announcementId, ids))
        .groupBy(announcementComments.announcementId)
        .execute(),
    ]);

    const reactionMap = new Map<string, Record<string, number>>();
    for (const r of reactionCount) {
      if (!reactionMap.has(r.announcementId)) {
        reactionMap.set(r.announcementId, {});
      }
      reactionMap.get(r.announcementId)![r.reactionType] = r.count;
    }
    const commentCountMap = new Map<string, number>();
    for (const c of commentCount)
      commentCountMap.set(c.announcementId, c.count);

    return rows.map((a) => {
      const byCompany = isCelebration(a.kind);
      return {
        id: a.id,
        kind: a.kind,
        category: a.category,
        categoryId: a.categoryId,
        title: a.title,
        body: a.body,
        image: a.image || null,
        reactionCounts: reactionMap.get(a.id) || {},
        commentCount: commentCountMap.get(a.id) || 0,
        publishedAt: a.publishedAt,
        createdBy: byCompany ? a.companyName : a.createdBy,
        createdById: byCompany ? null : a.createdById,
        role: byCompany ? null : a.role,
        avatarUrl: byCompany ? a.companyLogo || null : a.avatarUrl,
        subject: a.subjectId
          ? {
              employeeId: a.subjectId,
              name: `${a.subjectFirstName} ${a.subjectLastName}`,
              avatarUrl: a.subjectAvatar ?? null,
              jobTitle: a.subjectJobTitle ?? null,
              department: a.subjectDepartment ?? null,
            }
          : null,
        value: a.valueId ? { id: a.valueId, name: a.valueName! } : null,
        // How many years a work anniversary marks.
        years:
          a.kind === 'anniversary' && a.celebratedOn && a.subjectStartDate
            ? Number(a.celebratedOn.slice(0, 4)) -
              Number(a.subjectStartDate.slice(0, 4))
            : null,
      };
    });
  }

  /**
   * The feed, newest first, a page at a time (20 by default), with only the
   * posts this reader is meant to see. `kinds` narrows it, for filters.
   */
  async findAll(
    user: User,
    page: { limit?: number; offset?: number; kinds?: AnnouncementKind[] } = {},
  ) {
    const limit = Math.min(
      Math.max(Math.trunc(Number(page.limit)) || 20, 1),
      50,
    );
    const offset = Math.max(Math.trunc(Number(page.offset)) || 0, 0);
    const audience = await this.audienceOf(user);
    const kinds = page.kinds?.length ? page.kinds : undefined;

    return this.cache.getOrSetVersioned(
      user.companyId,
      [
        'announcements',
        'feed-v2',
        this.audienceKey(audience),
        `kinds:${kinds?.join(',') ?? 'all'}`,
        `limit:${limit}`,
        `offset:${offset}`,
      ],
      () =>
        this.feedItems(
          user.companyId,
          and(
            this.audienceWhere(audience),
            kinds ? inArray(announcements.kind, kinds) : undefined,
          ),
          { limit, offset },
        ),
      { tags: this.tags(user.companyId) },
    );
  }

  /** The two newest posts this reader may see, for Home. */
  async findAllLimitTwo(user: User) {
    return this.findAll(user, { limit: 2 });
  }

  /** The post, if this reader is meant to see it. Otherwise it reads as missing. */
  async visiblePost(id: string, user: User) {
    const [post] = await this.db
      .select()
      .from(announcements)
      .where(
        and(
          eq(announcements.id, id),
          eq(announcements.companyId, user.companyId),
        ),
      )
      .execute();
    if (!post || !this.canSee(await this.audienceOf(user), post)) {
      throw new BadRequestException(`Announcement with id ${id} not found`);
    }
    return post;
  }

  async findOne(id: string, user: User) {
    const userId = user.id;
    // User-specific; do not cache the entire object by default.
    const [announcement, likeCount, likedByCurrentUser, comments] =
      await Promise.all([
        this.visiblePost(id, user),
        this.reactionService.countReactionsByType(id),
        this.reactionService.hasUserReacted(id, userId),
        this.commentService.getComments(id, userId),
      ]);

    // Who it's about and the value it names, shaped as in the feed.
    const [item] = await this.feedItems(
      user.companyId,
      eq(announcements.id, id),
      { limit: 1, offset: 0 },
    );

    return {
      announcement,
      likeCount,
      likedByCurrentUser,
      comments,
      kind: announcement.kind,
      subject: item?.subject ?? null,
      value: item?.value ?? null,
      years: item?.years ?? null,
      author: item
        ? {
            name: item.createdBy,
            avatarUrl: item.avatarUrl,
            role: item.role,
            userId: item.createdById,
          }
        : null,
    };
  }

  async update(id: string, dto: UpdateAnnouncementDto, user: User) {
    await this.assertOwnAudience(dto, user.companyId);

    return this.db.transaction(async (tx) => {
      const [announcement] = await tx
        .select()
        .from(announcements)
        .where(
          and(
            eq(announcements.id, id),
            eq(announcements.companyId, user.companyId),
          ),
        )
        .execute();

      if (!announcement) {
        throw new BadRequestException(`Announcement with id ${id} not found`);
      }

      let image = dto.image;
      if (image?.startsWith('data:image')) {
        const fileName = `announcement-${Date.now()}.jpg`;
        image = await this.awsService.uploadImageToS3(
          user.companyId,
          fileName,
          image,
        );
      }

      const [updatedAnnouncement] = await tx
        .update(announcements)
        .set({
          title: dto.title,
          body: dto.body,
          image,
          link: dto.link || '',
          departmentId: dto.departmentId || null,
          locationId: dto.locationId || null,
          categoryId: dto.categoryId,
          publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : null,
        })
        .where(eq(announcements.id, id))
        .returning()
        .execute();

      await this.auditService.logAction({
        action: 'update',
        entity: 'announcement',
        entityId: updatedAnnouncement.id,
        userId: user.id,
        details: `Updated announcement with title: ${updatedAnnouncement.title}`,
        changes: {
          title: updatedAnnouncement.title,
          body: updatedAnnouncement.body,
          publishedAt: updatedAnnouncement.publishedAt,
        },
      });

      // Invalidate caches for this company’s announcements
      await this.cache.bumpCompanyVersion(user.companyId);

      return updatedAnnouncement;
    });
  }

  async remove(id: string, user: User) {
    return this.db.transaction(async (tx) => {
      const [announcement] = await tx
        .select()
        .from(announcements)
        .where(
          and(
            eq(announcements.id, id),
            eq(announcements.companyId, user.companyId),
          ),
        )
        .execute();

      if (!announcement) {
        throw new BadRequestException(`Announcement with id ${id} not found`);
      }

      await tx.delete(announcements).where(eq(announcements.id, id)).execute();

      // A shoutout's praise goes with it, out of the person's feedback too.
      if (announcement.feedbackId) {
        await tx
          .delete(performanceFeedback)
          .where(eq(performanceFeedback.id, announcement.feedbackId))
          .execute();
      }

      await this.auditService.logAction({
        action: 'delete',
        entity: 'announcement',
        entityId: id,
        userId: user.id,
        details: `Deleted announcement with title: ${announcement.title}`,
      });

      // Invalidate caches
      await this.cache.bumpCompanyVersion(user.companyId);

      return { message: 'Announcement deleted successfully' };
    });
  }

  async getAllCreateElements(companyId: string) {
    return this.cache.getOrSetVersioned(
      companyId,
      ['announcements', 'create-elements'],
      async () => {
        const [categories, allDepartments, AllLocations] = await Promise.all([
          this.db
            .select({
              id: announcementCategories.id,
              name: announcementCategories.name,
            })
            .from(announcementCategories)
            .where(eq(announcementCategories.companyId, companyId))
            .execute(),

          this.db
            .select({
              id: departments.id,
              name: departments.name,
            })
            .from(departments)
            .where(eq(departments.companyId, companyId))
            .execute(),

          this.db
            .select({
              id: companyLocations.id,
              name: companyLocations.name,
            })
            .from(companyLocations)
            .where(eq(companyLocations.companyId, companyId))
            .execute(),
        ]);

        return {
          categories,
          departments: allDepartments,
          locations: AllLocations,
        };
      },
      { tags: this.tags(companyId) },
    );
  }
}
