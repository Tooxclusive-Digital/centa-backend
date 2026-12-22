import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { ChatReportsService } from 'src/modules/chat/chat-reports.service';

import { AnnouncementService } from './announcement.service';
import { plainText } from './feed/html';
import { announcementComments } from './schema/announcements.schema';

/** Reporting a comment or a post in the feed to HR, with a copy of it. */
@Injectable()
export class FeedModerationService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly announcements: AnnouncementService,
    private readonly reports: ChatReportsService,
  ) {}

  async reportComment(user: User, commentId: string, reason?: string) {
    const [comment] = await this.db
      .select()
      .from(announcementComments)
      .where(eq(announcementComments.id, commentId));
    if (!comment) throw new BadRequestException('Comment not found');
    // Only on a post they can see, in their own company.
    await this.announcements.visiblePost(comment.announcementId, user);
    if (comment.createdBy === user.id) {
      throw new BadRequestException('You can’t report your own comment.');
    }
    return this.reports.file(user, {
      kind: 'comment',
      reason,
      body: comment.comment,
      aboutUserId: comment.createdBy,
      writtenAt: comment.createdAt,
      commentId: comment.id,
      announcementId: comment.announcementId,
    });
  }

  async reportPost(user: User, postId: string, reason?: string) {
    const post = await this.announcements.visiblePost(postId, user);
    if (post.createdBy === user.id) {
      throw new BadRequestException('You can’t report your own post.');
    }
    return this.reports.file(user, {
      kind: 'post',
      reason,
      body: `${post.title}\n${plainText(post.body)}`.trim(),
      aboutUserId: post.createdBy,
      writtenAt: post.publishedAt,
      announcementId: post.id,
    });
  }
}
