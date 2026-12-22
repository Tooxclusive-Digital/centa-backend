import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, inArray, or } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import { ChatPeopleService, FORMER_COLLEAGUE } from './chat-people.service';
import { ChatRealtimeService } from './chat-realtime.service';
import { CHAT_RULES, CHAT_RULES_VERSION } from './chat-rules';
import { chatBlocks, chatRulesAccepted } from './schema/chat.schema';

/**
 * Blocking people, and agreeing to the rules before posting. A block stops
 * direct messages both ways. It doesn't touch work: approvals, tasks and
 * company news still reach everyone.
 */
@Injectable()
export class ChatSafetyService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly people: ChatPeopleService,
    private readonly realtime: ChatRealtimeService,
  ) {}

  // ---------------------------------------------------------------------------
  // The rules
  // ---------------------------------------------------------------------------

  async rules(user: User) {
    return {
      version: CHAT_RULES_VERSION,
      rules: CHAT_RULES,
      acceptedAt: await this.acceptedAt(user.id),
    };
  }

  async acceptRules(user: User, version: number) {
    if (user.impersonatedBy) {
      throw new ForbiddenException(
        'Only the person can agree to these, not a support session.',
      );
    }
    // Agreed to an older text than the one here now.
    if (version !== CHAT_RULES_VERSION) {
      throw new BadRequestException(
        'The rules have changed. Please read them again.',
      );
    }
    await this.db
      .insert(chatRulesAccepted)
      .values({ userId: user.id, version, acceptedAt: new Date() })
      .onConflictDoNothing();
    return this.rules(user);
  }

  async assertAcceptedRules(user: User) {
    if (!(await this.acceptedAt(user.id))) {
      throw new ForbiddenException(
        'Read and agree to the chat rules first. If you don’t see them, refresh the page.',
      );
    }
  }

  private async acceptedAt(userId: string) {
    const [row] = await this.db
      .select({ acceptedAt: chatRulesAccepted.acceptedAt })
      .from(chatRulesAccepted)
      .where(
        and(
          eq(chatRulesAccepted.userId, userId),
          eq(chatRulesAccepted.version, CHAT_RULES_VERSION),
        ),
      )
      .limit(1);
    return row?.acceptedAt ?? null;
  }

  // ---------------------------------------------------------------------------
  // Blocking
  // ---------------------------------------------------------------------------

  /** People you've blocked, latest first. */
  async blocks(user: User) {
    await this.people.assertCanChat(user);
    const rows = await this.db
      .select({
        userId: chatBlocks.blockedId,
        blockedAt: chatBlocks.createdAt,
      })
      .from(chatBlocks)
      .where(
        and(
          eq(chatBlocks.blockerId, user.id),
          eq(chatBlocks.companyId, user.companyId),
        ),
      )
      .orderBy(desc(chatBlocks.createdAt));
    const profiles = await this.people.profiles(
      user.companyId,
      rows.map((r) => r.userId),
    );
    return rows.map(({ userId, blockedAt }) => {
      const p = profiles.get(userId) ?? { userId, ...FORMER_COLLEAGUE };
      return {
        userId,
        name: p.name,
        firstName: p.firstName,
        avatarUrl: p.avatarUrl,
        jobRole: p.jobRole,
        active: p.active,
        blockedAt,
      };
    });
  }

  async block(user: User, otherId: string) {
    await this.people.assertCanChat(user);
    if (otherId === user.id) {
      throw new BadRequestException('You can’t block yourself.');
    }
    const profiles = await this.people.profiles(user.companyId, [otherId]);
    if (!profiles.has(otherId)) {
      throw new NotFoundException('Person not found.');
    }
    await this.db
      .insert(chatBlocks)
      .values({
        blockerId: user.id,
        blockedId: otherId,
        companyId: user.companyId,
        createdAt: new Date(),
      })
      .onConflictDoNothing();
    // Your other devices, and nobody else's.
    this.realtime.emit([user.id], 'blocks', {});
    return { blocked: true };
  }

  async unblock(user: User, otherId: string) {
    await this.people.assertCanChat(user);
    await this.db
      .delete(chatBlocks)
      .where(
        and(
          eq(chatBlocks.blockerId, user.id),
          eq(chatBlocks.blockedId, otherId),
        ),
      );
    this.realtime.emit([user.id], 'blocks', {});
    return { blocked: false };
  }

  /** Of these people, the ones you've blocked and the ones who blocked you. */
  async blocksBetween(userId: string, others: string[]) {
    const ids = [...new Set(others)].filter((id) => id !== userId);
    const byMe = new Set<string>();
    const byThem = new Set<string>();
    if (!ids.length) return { byMe, byThem };
    const rows = await this.db
      .select({
        blockerId: chatBlocks.blockerId,
        blockedId: chatBlocks.blockedId,
      })
      .from(chatBlocks)
      .where(
        or(
          and(
            eq(chatBlocks.blockerId, userId),
            inArray(chatBlocks.blockedId, ids),
          ),
          and(
            eq(chatBlocks.blockedId, userId),
            inArray(chatBlocks.blockerId, ids),
          ),
        ),
      );
    for (const row of rows) {
      if (row.blockerId === userId) byMe.add(row.blockedId);
      else byThem.add(row.blockerId);
    }
    return { byMe, byThem };
  }

  /** Stops a direct message when either of the two has blocked the other. */
  async assertNotBlocked(userId: string, otherId: string) {
    const { byMe, byThem } = await this.blocksBetween(userId, [otherId]);
    if (byMe.has(otherId)) {
      throw new ForbiddenException(
        'You blocked this person. Unblock them to send a message.',
      );
    }
    if (byThem.has(otherId)) {
      throw new ForbiddenException('You can’t message this person.');
    }
  }
}
