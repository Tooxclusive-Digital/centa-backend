import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  and,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  notExists,
  or,
  sql,
} from 'drizzle-orm';

import { assertDecent } from 'src/common/text/offensive-words';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import {
  ChatAttachmentsService,
  type ChatAttachment,
} from './chat-attachments.service';
import {
  ChatPeopleService,
  FORMER_COLLEAGUE,
  type ChatProfile,
} from './chat-people.service';
import { ChatRealtimeService } from './chat-realtime.service';
import { ChatSafetyService } from './chat-safety.service';
import {
  AddChatMembersDto,
  ChatMessagesQueryDto,
  CreateGroupChatDto,
  MAX_GROUP_MEMBERS,
  SendChatMessageDto,
  UploadChatAttachmentDto,
} from './dto/chat.dto';
import {
  chatBlocks,
  chatConversations,
  chatMembers,
  chatMessageReports,
  chatMessages,
} from './schema/chat.schema';

type Conversation = typeof chatConversations.$inferSelect;
type Member = typeof chatMembers.$inferSelect;
type MessageRow = typeof chatMessages.$inferSelect;

export type ChatMessage = {
  id: string;
  conversationId: string;
  senderId: string | null;
  kind: string;
  /** Empty once deleted. */
  body: string;
  clientId: string | null;
  createdAt: Date;
  editedAt: Date | null;
  deletedAt: Date | null;
  /** Photos and documents, with links good for an hour. */
  attachments: ChatAttachment[];
};

export const toMessage = (
  m: MessageRow,
  attachments: ChatAttachment[] = [],
): ChatMessage => ({
  id: m.id,
  conversationId: m.conversationId,
  senderId: m.senderId,
  kind: m.kind,
  body: m.deletedAt ? '' : m.body,
  clientId: m.clientId,
  createdAt: m.createdAt,
  editedAt: m.editedAt,
  deletedAt: m.deletedAt,
  attachments: m.deletedAt ? [] : attachments,
});

/** A push or preview line for a message with files and no text. */
export function describeFiles(files: { kind: string; fileName: string }[]) {
  const photos = files.filter((f) => f.kind === 'image').length;
  if (photos === files.length) {
    return photos === 1 ? 'Sent a photo' : `Sent ${photos} photos`;
  }
  return files.length === 1
    ? `Sent ${files[0].fileName}`
    : `Sent ${files.length} files`;
}

const person = (p: ChatProfile) => ({
  userId: p.userId,
  name: p.name,
  firstName: p.firstName,
  avatarUrl: p.avatarUrl,
  jobRole: p.jobRole,
  active: p.active,
});

/** "Bola", "Bola and Chidi", "Bola, Chidi and Dayo". */
export function listNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Text without surrounding space or Windows line ends. */
const tidy = (text: string | undefined) =>
  (text ?? '').replace(/\r\n/g, '\n').trim();

/** A message's or name's text: no surrounding space, never blank. */
function clean(text: string, blank: string) {
  const value = tidy(text);
  if (!value) throw new BadRequestException(blank);
  return value;
}

/**
 * Direct and group chats between staff. Every read and write checks that
 * you're in the conversation now; anyone else gets "not found", admins
 * included. Timestamps are set here, never by the database, so reads and
 * message times compare on one clock.
 */
@Injectable()
export class ChatService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly people: ChatPeopleService,
    private readonly realtime: ChatRealtimeService,
    private readonly attachments: ChatAttachmentsService,
    private readonly safety: ChatSafetyService,
  ) {}

  // ---------------------------------------------------------------------------
  // Conversations
  // ---------------------------------------------------------------------------

  async directory(user: User, search?: string) {
    await this.people.assertCanChat(user);
    return (await this.people.people(user, search)).map(person);
  }

  /** Your chats, latest first. A direct chat shows once it has a message. */
  async list(user: User) {
    await this.people.assertCanChat(user);
    const rows = await this.db
      .select({ c: chatConversations, m: chatMembers })
      .from(chatMembers)
      .innerJoin(
        chatConversations,
        eq(chatConversations.id, chatMembers.conversationId),
      )
      .where(
        and(
          eq(chatMembers.userId, user.id),
          isNull(chatMembers.leftAt),
          eq(chatConversations.companyId, user.companyId),
          or(
            eq(chatConversations.kind, 'group'),
            isNotNull(chatConversations.lastMessageAt),
            eq(chatConversations.createdBy, user.id),
          ),
        ),
      )
      .orderBy(
        desc(
          sql`coalesce(${chatConversations.lastMessageAt}, ${chatConversations.createdAt})`,
        ),
      )
      .limit(200);
    return this.summaries(user, rows);
  }

  async get(user: User, conversationId: string) {
    await this.people.assertCanChat(user);
    const row = await this.membership(user, conversationId);
    const [summary] = await this.summaries(user, [row]);
    return summary;
  }

  /** Unread messages in chats you haven't muted: the badge. */
  async unread(user: User) {
    await this.people.assertCanChat(user);
    const [row] = await this.db
      .select({ total: sql<number>`cast(count(*) as int)` })
      .from(chatMessages)
      .innerJoin(
        chatMembers,
        and(
          eq(chatMembers.conversationId, chatMessages.conversationId),
          eq(chatMembers.userId, user.id),
          isNull(chatMembers.leftAt),
          eq(chatMembers.muted, false),
        ),
      )
      .where(
        and(
          eq(chatMessages.companyId, user.companyId),
          this.unreadFor(user.id),
        ),
      );
    // The app has only your employee id; chat goes by your user id.
    return { total: row?.total ?? 0, userId: user.id };
  }

  /** Opens the chat with one person, starting it if there isn't one. */
  async startDirect(user: User, otherId: string) {
    await this.people.assertCanChat(user);
    if (otherId === user.id) {
      throw new BadRequestException('You can’t start a chat with yourself.');
    }
    const allowed = await this.people.messageable(user.companyId, [otherId]);
    if (!allowed.has(otherId)) {
      throw new NotFoundException('You can’t message this person.');
    }

    const directKey = [user.id, otherId].sort().join(':');
    const [existing] = await this.db
      .select({ id: chatConversations.id })
      .from(chatConversations)
      .where(
        and(
          eq(chatConversations.companyId, user.companyId),
          eq(chatConversations.directKey, directKey),
        ),
      );
    // A block stops new chats. An old one still opens, to read or unblock.
    if (existing) return this.get(user, existing.id);
    await this.safety.assertNotBlocked(user.id, otherId);

    const now = new Date();
    const [created] = await this.db
      .insert(chatConversations)
      .values({
        companyId: user.companyId,
        kind: 'direct',
        directKey,
        createdBy: user.id,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .returning();

    let conversation: Conversation | undefined = created;
    if (created) {
      await this.db
        .insert(chatMembers)
        .values(
          [user.id, otherId].map((userId) => ({
            conversationId: created.id,
            userId,
            joinedAt: now,
          })),
        )
        .onConflictDoNothing();
    } else {
      [conversation] = await this.db
        .select()
        .from(chatConversations)
        .where(
          and(
            eq(chatConversations.companyId, user.companyId),
            eq(chatConversations.directKey, directKey),
          ),
        );
    }
    if (!conversation) throw new NotFoundException('Chat not found.');
    return this.get(user, conversation.id);
  }

  async createGroup(user: User, dto: CreateGroupChatDto) {
    await this.people.assertCanChat(user);
    await this.safety.assertAcceptedRules(user);
    const name = clean(dto.name, 'Give the group a name.');
    assertDecent(name, 'That name');
    const others = [...new Set(dto.userIds)].filter((id) => id !== user.id);
    if (!others.length) {
      throw new BadRequestException('Add at least one person to the group.');
    }
    await this.assertMessageable(user, others);

    const now = new Date();
    const me = await this.profileOf(user);
    const conversation = await this.db.transaction(async (tx) => {
      const [created] = await tx
        .insert(chatConversations)
        .values({
          companyId: user.companyId,
          kind: 'group',
          name,
          createdBy: user.id,
          lastMessageAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .returning();
      await tx.insert(chatMembers).values([
        {
          conversationId: created.id,
          userId: user.id,
          role: 'owner',
          joinedAt: now,
          lastReadAt: now,
        },
        ...others.map((userId) => ({
          conversationId: created.id,
          userId,
          joinedAt: now,
        })),
      ]);
      await tx.insert(chatMessages).values({
        conversationId: created.id,
        companyId: user.companyId,
        senderId: user.id,
        kind: 'system',
        body: `${me.name} created the group`,
        createdAt: now,
      });
      return created;
    });

    this.realtime.emit([user.id, ...others], 'conversation', {
      conversationId: conversation.id,
    });
    await this.notifyPeople(
      user.companyId,
      others,
      name,
      `${me.name} added you to the group`,
      conversation.id,
    );
    return this.get(user, conversation.id);
  }

  async rename(user: User, conversationId: string, rawName: string) {
    await this.people.assertCanChat(user);
    const { c } = await this.membership(user, conversationId);
    if (c.kind !== 'group') {
      throw new BadRequestException('Only groups have a name.');
    }
    const name = clean(rawName, 'Give the group a name.');
    assertDecent(name, 'That name');
    if (name !== c.name) {
      await this.safety.assertAcceptedRules(user);
      const now = new Date();
      const me = await this.profileOf(user);
      await this.db
        .update(chatConversations)
        .set({ name, updatedAt: now })
        .where(eq(chatConversations.id, c.id));
      await this.systemMessage(
        user,
        c.id,
        `${me.name} renamed the group to “${name}”`,
        now,
      );
    }
    return this.get(user, conversationId);
  }

  async addMembers(user: User, conversationId: string, dto: AddChatMembersDto) {
    await this.people.assertCanChat(user);
    const { c } = await this.membership(user, conversationId);
    if (c.kind !== 'group') {
      throw new BadRequestException('Start a group to chat with more people.');
    }
    const current = await this.currentMembers(c.id);
    const inGroup = new Set(current.map((m) => m.userId));
    const adding = [...new Set(dto.userIds)].filter((id) => !inGroup.has(id));
    if (!adding.length) return this.get(user, conversationId);
    if (current.length + adding.length > MAX_GROUP_MEMBERS) {
      throw new BadRequestException(
        `A group can have up to ${MAX_GROUP_MEMBERS} people.`,
      );
    }
    await this.assertMessageable(user, adding);

    const now = new Date();
    // Someone added back reads from now, like anyone new.
    for (const userId of adding) {
      await this.db
        .insert(chatMembers)
        .values({ conversationId: c.id, userId, joinedAt: now })
        .onConflictDoUpdate({
          target: [chatMembers.conversationId, chatMembers.userId],
          set: {
            leftAt: null,
            joinedAt: now,
            lastReadAt: null,
            role: 'member',
            muted: false,
          },
        });
    }
    const profiles = await this.people.profiles(user.companyId, [
      user.id,
      ...adding,
    ]);
    const me = profiles.get(user.id) ?? {
      userId: user.id,
      ...FORMER_COLLEAGUE,
    };
    const names = adding.map(
      (id) => profiles.get(id)?.name ?? FORMER_COLLEAGUE.name,
    );
    await this.systemMessage(
      user,
      c.id,
      `${me.name} added ${listNames(names)}`,
      now,
    );

    this.realtime.emit([...inGroup, ...adding], 'conversation', {
      conversationId: c.id,
    });
    await this.notifyPeople(
      user.companyId,
      adding,
      c.name ?? 'Group chat',
      `${me.name} added you to the group`,
      c.id,
    );
    return this.get(user, conversationId);
  }

  /** Leave a group, or take someone else out of it. */
  async removeMember(user: User, conversationId: string, targetId: string) {
    await this.people.assertCanChat(user);
    const { c } = await this.membership(user, conversationId);
    if (c.kind !== 'group') {
      throw new BadRequestException('You can’t leave a direct chat.');
    }
    const current = await this.currentMembers(c.id);
    if (!current.some((m) => m.userId === targetId)) {
      throw new NotFoundException('They aren’t in this group.');
    }

    const now = new Date();
    await this.db
      .update(chatMembers)
      .set({ leftAt: now })
      .where(
        and(
          eq(chatMembers.conversationId, c.id),
          eq(chatMembers.userId, targetId),
        ),
      );

    const profiles = await this.people.profiles(user.companyId, [
      user.id,
      targetId,
    ]);
    const me = profiles.get(user.id)?.name ?? FORMER_COLLEAGUE.name;
    const them = profiles.get(targetId)?.name ?? FORMER_COLLEAGUE.name;
    const leaving = targetId === user.id;
    await this.systemMessage(
      user,
      c.id,
      leaving ? `${me} left` : `${me} removed ${them}`,
      now,
    );

    this.realtime.emit(
      current.map((m) => m.userId),
      'conversation',
      { conversationId: c.id },
    );
    return leaving ? { left: true } : this.get(user, conversationId);
  }

  async markRead(user: User, conversationId: string) {
    await this.people.assertCanChat(user);
    const { c } = await this.membership(user, conversationId);
    const lastReadAt = new Date();
    await this.db
      .update(chatMembers)
      .set({ lastReadAt })
      .where(
        and(
          eq(chatMembers.conversationId, c.id),
          eq(chatMembers.userId, user.id),
        ),
      );
    const current = await this.currentMembers(c.id);
    this.realtime.emit(
      current.map((m) => m.userId),
      'read',
      {
        conversationId: c.id,
        userId: user.id,
        lastReadAt,
      },
    );
    return { lastReadAt };
  }

  async mute(user: User, conversationId: string, muted: boolean) {
    await this.people.assertCanChat(user);
    const { c } = await this.membership(user, conversationId);
    await this.db
      .update(chatMembers)
      .set({ muted })
      .where(
        and(
          eq(chatMembers.conversationId, c.id),
          eq(chatMembers.userId, user.id),
        ),
      );
    return { muted };
  }

  // ---------------------------------------------------------------------------
  // Messages
  // ---------------------------------------------------------------------------

  /** A page of messages, oldest first, from when you joined. */
  async messages(user: User, conversationId: string, q: ChatMessagesQueryDto) {
    await this.people.assertCanChat(user);
    const { m } = await this.membership(user, conversationId);
    const limit = q.limit ?? 50;

    let before: { createdAt: Date; id: string } | undefined;
    if (q.before) {
      [before] = await this.db
        .select({ createdAt: chatMessages.createdAt, id: chatMessages.id })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.id, q.before),
            eq(chatMessages.conversationId, conversationId),
          ),
        );
      if (!before) throw new NotFoundException('Message not found.');
    }

    const rows = await this.db
      .select()
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.conversationId, conversationId),
          gte(chatMessages.createdAt, m.joinedAt),
          before
            ? or(
                lt(chatMessages.createdAt, before.createdAt),
                and(
                  eq(chatMessages.createdAt, before.createdAt),
                  lt(chatMessages.id, before.id),
                ),
              )
            : undefined,
        ),
      )
      .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
      .limit(limit + 1);

    const page = rows.slice(0, limit).reverse();
    const files = await this.attachments.forMessages(page);
    const profiles = await this.people.profiles(
      user.companyId,
      page.map((r) => r.senderId).filter((id): id is string => Boolean(id)),
    );
    return {
      messages: page.map((r) => toMessage(r, files.get(r.id))),
      hasMore: rows.length > limit,
      people: Object.fromEntries(
        [...profiles.values()].map((p) => [p.userId, person(p)]),
      ),
    };
  }

  async send(user: User, conversationId: string, dto: SendChatMessageDto) {
    await this.people.assertCanChat(user);
    await this.safety.assertAcceptedRules(user);
    const { c } = await this.membership(user, conversationId);

    // Sent before: the device retried. Nothing new to tell anyone.
    const earlier = await this.earlierSend(user, c.id, dto.clientId);
    if (earlier) return earlier;

    const current = await this.currentMembers(c.id);
    await this.assertCanSend(user, c, current);
    const files = await this.attachments.unsent(
      user,
      c.id,
      dto.attachmentIds ?? [],
    );
    const body = tidy(dto.body);
    if (!body && !files.length) {
      throw new BadRequestException('Write a message first.');
    }
    assertDecent(body);

    const now = new Date();
    const [created] = await this.db
      .insert(chatMessages)
      .values({
        conversationId: c.id,
        companyId: user.companyId,
        senderId: user.id,
        kind: 'text',
        body,
        clientId: dto.clientId ?? null,
        createdAt: now,
      })
      .onConflictDoNothing()
      .returning();

    // The same send, twice at once: the other one won.
    if (!created) {
      const winner = await this.earlierSend(user, c.id, dto.clientId);
      if (!winner) throw new BadRequestException('The message wasn’t sent.');
      return winner;
    }
    await this.attachments.attach(
      files.map((f) => f.id),
      created.id,
    );
    const attached = await Promise.all(
      files.map((f) => this.attachments.describe(f)),
    );

    await this.db
      .update(chatConversations)
      .set({ lastMessageAt: now, updatedAt: now })
      .where(eq(chatConversations.id, c.id));
    await this.db
      .update(chatMembers)
      .set({ lastReadAt: now })
      .where(
        and(
          eq(chatMembers.conversationId, c.id),
          eq(chatMembers.userId, user.id),
        ),
      );

    const message = toMessage(created, attached);
    const profiles = await this.people.profiles(
      user.companyId,
      current.map((m) => m.userId).concat(user.id),
    );
    const line = body || describeFiles(attached);
    const me = profiles.get(user.id) ?? {
      userId: user.id,
      ...FORMER_COLLEAGUE,
    };
    this.realtime.emit(
      current.map((m) => m.userId),
      'message',
      {
        conversationId: c.id,
        message,
        sender: person(me),
      },
    );

    // In a group, no push from someone you've blocked.
    const { byThem } = await this.safety.blocksBetween(
      user.id,
      current.map((m) => m.userId),
    );
    const phones = current
      .filter((m) => m.userId !== user.id && !m.muted && !byThem.has(m.userId))
      .map((m) => profiles.get(m.userId)?.employeeId)
      .filter((id): id is string => Boolean(id));
    if (c.kind === 'direct') {
      this.realtime.notify(phones, me.name, line, c.id);
    } else {
      this.realtime.notify(
        phones,
        c.name ?? 'Group chat',
        `${me.firstName}: ${line}`,
        c.id,
      );
    }
    return message;
  }

  async edit(user: User, messageId: string, rawBody: string) {
    await this.people.assertCanChat(user);
    const message = await this.ownMessage(user, messageId);
    const files = await this.attachments.forMessages([message]);
    const body = tidy(rawBody);
    // A message with files can lose its text, not everything.
    if (!body && !files.get(message.id)?.length) {
      throw new BadRequestException('Write a message first.');
    }
    assertDecent(body);
    // Editing an old message would be a way round a block.
    const { c } = await this.membership(user, message.conversationId);
    if (c.kind === 'direct') {
      const otherId = (await this.currentMembers(c.id)).find(
        (m) => m.userId !== user.id,
      )?.userId;
      if (otherId) await this.safety.assertNotBlocked(user.id, otherId);
    }
    const [updated] = await this.db
      .update(chatMessages)
      .set({ body, editedAt: new Date() })
      .where(eq(chatMessages.id, message.id))
      .returning();
    await this.announceChange(updated, files.get(updated.id));
    return toMessage(updated, files.get(updated.id));
  }

  async remove(user: User, messageId: string) {
    await this.people.assertCanChat(user);
    const message = await this.ownMessage(user, messageId);
    return toMessage(await this.clear(message.id));
  }

  /** HR takes a reported message out of its chat. They keep the copy. */
  async removeReported(companyId: string, messageId: string) {
    const [message] = await this.db
      .select({ id: chatMessages.id, deletedAt: chatMessages.deletedAt })
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, messageId),
          eq(chatMessages.companyId, companyId),
        ),
      );
    if (message && !message.deletedAt) await this.clear(message.id);
  }

  /** Empties a message for everyone. Its files go too, unless it was reported. */
  private async clear(messageId: string) {
    const [updated] = await this.db
      .update(chatMessages)
      .set({ body: '', deletedAt: new Date() })
      .where(eq(chatMessages.id, messageId))
      .returning();
    const [reported] = await this.db
      .select({ id: chatMessageReports.id })
      .from(chatMessageReports)
      .where(eq(chatMessageReports.messageId, messageId))
      .limit(1);
    await this.attachments.discard(messageId, Boolean(reported));
    await this.announceChange(updated);
    return updated;
  }

  // ---------------------------------------------------------------------------
  // Files
  // ---------------------------------------------------------------------------

  /** Uploads a photo or document to send in this chat. */
  async uploadAttachment(
    user: User,
    conversationId: string,
    dto: UploadChatAttachmentDto,
  ) {
    await this.people.assertCanChat(user);
    await this.safety.assertAcceptedRules(user);
    const { c } = await this.membership(user, conversationId);
    await this.assertCanSend(user, c, await this.currentMembers(c.id));
    return this.attachments.upload(user, c.id, dto.file, dto.fileName);
  }

  /** A fresh link to a file in a message you can see, or one you're sending. */
  async attachmentLink(user: User, attachmentId: string) {
    await this.people.assertCanChat(user);
    const row = await this.attachments.find(user.companyId, attachmentId);
    if (!row) throw new NotFoundException('File not found.');
    if (row.messageId) {
      const message = await this.visibleMessage(user, row.messageId);
      if (message.deletedAt) throw new NotFoundException('File not found.');
    } else {
      if (row.uploadedBy !== user.id) {
        throw new NotFoundException('File not found.');
      }
      await this.membership(user, row.conversationId);
    }
    return this.attachments.describe(row);
  }

  /** A message you can see: you're in its chat and it's from after you joined. */
  async visibleMessage(user: User, messageId: string) {
    const [message] = await this.db
      .select()
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.id, messageId),
          eq(chatMessages.companyId, user.companyId),
        ),
      );
    if (!message) throw new NotFoundException('Message not found.');
    const { m } = await this.membership(user, message.conversationId);
    if (message.createdAt < m.joinedAt) {
      throw new NotFoundException('Message not found.');
    }
    return message;
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  /** You, in a chat you haven't left, in your company. Else "not found". */
  private async membership(user: User, conversationId: string) {
    const [row] = await this.db
      .select({ c: chatConversations, m: chatMembers })
      .from(chatMembers)
      .innerJoin(
        chatConversations,
        eq(chatConversations.id, chatMembers.conversationId),
      )
      .where(
        and(
          eq(chatMembers.conversationId, conversationId),
          eq(chatMembers.userId, user.id),
          isNull(chatMembers.leftAt),
          eq(chatConversations.companyId, user.companyId),
        ),
      )
      .limit(1);
    if (!row) throw new NotFoundException('Chat not found.');
    return row;
  }

  /** Not to a direct chat with someone who has left, or past a block. */
  private async assertCanSend(user: User, c: Conversation, current: Member[]) {
    if (c.kind !== 'direct') return;
    const otherId = current.find((m) => m.userId !== user.id)?.userId;
    const allowed = otherId
      ? await this.people.messageable(user.companyId, [otherId])
      : new Set<string>();
    if (!otherId || !allowed.has(otherId)) {
      throw new ForbiddenException(
        'This person no longer works here, so they can’t get messages.',
      );
    }
    await this.safety.assertNotBlocked(user.id, otherId);
  }

  /** The message this device already sent with this client id, if any. */
  private async earlierSend(
    user: User,
    conversationId: string,
    clientId: string | undefined,
  ) {
    if (!clientId) return null;
    const [earlier] = await this.db
      .select()
      .from(chatMessages)
      .where(
        and(
          eq(chatMessages.conversationId, conversationId),
          eq(chatMessages.senderId, user.id),
          eq(chatMessages.clientId, clientId),
        ),
      );
    if (!earlier) return null;
    const files = await this.attachments.forMessages([earlier]);
    return toMessage(earlier, files.get(earlier.id));
  }

  private currentMembers(conversationId: string) {
    return this.db
      .select()
      .from(chatMembers)
      .where(
        and(
          eq(chatMembers.conversationId, conversationId),
          isNull(chatMembers.leftAt),
        ),
      );
  }

  /** Not yours, deleted or a system line: you can't change it. */
  private async ownMessage(user: User, messageId: string) {
    const message = await this.visibleMessage(user, messageId);
    if (message.senderId !== user.id || message.kind !== 'text') {
      throw new ForbiddenException('You can only change your own messages.');
    }
    if (message.deletedAt) {
      throw new BadRequestException('This message was deleted.');
    }
    return message;
  }

  private async announceChange(
    message: MessageRow,
    files: ChatAttachment[] = [],
  ) {
    const current = await this.currentMembers(message.conversationId);
    this.realtime.emit(
      current.map((m) => m.userId),
      'message-updated',
      {
        conversationId: message.conversationId,
        message: toMessage(message, files),
      },
    );
  }

  /** "Ada added Bola": a line in the chat, sent to everyone in it. */
  private async systemMessage(
    user: User,
    conversationId: string,
    body: string,
    now: Date,
  ) {
    const [created] = await this.db
      .insert(chatMessages)
      .values({
        conversationId,
        companyId: user.companyId,
        senderId: user.id,
        kind: 'system',
        body,
        createdAt: now,
      })
      .returning();
    await this.db
      .update(chatConversations)
      .set({ lastMessageAt: now, updatedAt: now })
      .where(eq(chatConversations.id, conversationId));
    const current = await this.currentMembers(conversationId);
    const profile = await this.profileOf(user);
    this.realtime.emit(
      current.map((m) => m.userId),
      'message',
      {
        conversationId,
        message: toMessage(created),
        sender: person(profile),
      },
    );
  }

  private async profileOf(user: User) {
    const profiles = await this.people.profiles(user.companyId, [user.id]);
    return profiles.get(user.id) ?? { userId: user.id, ...FORMER_COLLEAGUE };
  }

  private async assertMessageable(user: User, userIds: string[]) {
    const allowed = await this.people.messageable(user.companyId, userIds);
    if (userIds.some((id) => !allowed.has(id))) {
      throw new BadRequestException('Some of these people can’t be messaged.');
    }
    // Nor can a group be a way round a block, whoever made it.
    const { byMe, byThem } = await this.safety.blocksBetween(user.id, userIds);
    const blocked = userIds.filter((id) => byMe.has(id) || byThem.has(id));
    if (blocked.length) {
      const profiles = await this.people.profiles(user.companyId, blocked);
      const names = blocked.map(
        (id) => profiles.get(id)?.name ?? FORMER_COLLEAGUE.name,
      );
      throw new BadRequestException(
        `You can’t add ${listNames(names)} to a group.`,
      );
    }
  }

  private async notifyPeople(
    companyId: string,
    userIds: string[],
    title: string,
    body: string,
    conversationId: string,
  ) {
    const profiles = await this.people.profiles(companyId, userIds);
    const phones = [...profiles.values()]
      .map((p) => p.employeeId)
      .filter((id): id is string => Boolean(id));
    this.realtime.notify(phones, title, body, conversationId);
  }

  /** Messages after your last read, since you joined, from someone else you haven't blocked. */
  private unreadFor(userId: string) {
    return and(
      gte(chatMessages.createdAt, chatMembers.joinedAt),
      or(
        isNull(chatMembers.lastReadAt),
        gt(chatMessages.createdAt, chatMembers.lastReadAt),
      ),
      sql`${chatMessages.senderId} is distinct from ${userId}`,
      isNull(chatMessages.deletedAt),
      notExists(
        this.db
          .select({ one: sql`1` })
          .from(chatBlocks)
          .where(
            and(
              eq(chatBlocks.blockerId, userId),
              eq(chatBlocks.blockedId, chatMessages.senderId),
            ),
          ),
      ),
    );
  }

  /** What the chat list and a chat's header show. */
  private async summaries(user: User, rows: { c: Conversation; m: Member }[]) {
    if (!rows.length) return [];
    const ids = rows.map((r) => r.c.id);

    const members = await this.db
      .select()
      .from(chatMembers)
      .where(
        and(
          inArray(chatMembers.conversationId, ids),
          isNull(chatMembers.leftAt),
        ),
      );

    const last = await this.db
      .selectDistinctOn([chatMessages.conversationId])
      .from(chatMessages)
      .innerJoin(
        chatMembers,
        and(
          eq(chatMembers.conversationId, chatMessages.conversationId),
          eq(chatMembers.userId, user.id),
        ),
      )
      .where(
        and(
          inArray(chatMessages.conversationId, ids),
          gte(chatMessages.createdAt, chatMembers.joinedAt),
        ),
      )
      .orderBy(
        chatMessages.conversationId,
        desc(chatMessages.createdAt),
        desc(chatMessages.id),
      );

    const unread = await this.db
      .select({
        conversationId: chatMessages.conversationId,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(chatMessages)
      .innerJoin(
        chatMembers,
        and(
          eq(chatMembers.conversationId, chatMessages.conversationId),
          eq(chatMembers.userId, user.id),
        ),
      )
      .where(
        and(inArray(chatMessages.conversationId, ids), this.unreadFor(user.id)),
      )
      .groupBy(chatMessages.conversationId);

    const profiles = await this.people.profiles(user.companyId, [
      ...members.map((m) => m.userId),
      ...last
        .map((l) => l.chat_messages.senderId)
        .filter((id): id is string => Boolean(id)),
    ]);
    const profileOf = (userId: string) =>
      profiles.get(userId) ?? { userId, ...FORMER_COLLEAGUE };
    const lastBy = new Map(
      last.map((l) => [l.chat_messages.conversationId, l.chat_messages]),
    );
    const lastFiles = await this.attachments.forMessages(
      last.map((l) => l.chat_messages),
    );
    const unreadBy = new Map(unread.map((u) => [u.conversationId, u.count]));

    return rows.map(({ c, m }) => {
      const inChat = members.filter((x) => x.conversationId === c.id);
      const otherMember =
        c.kind === 'direct'
          ? inChat.find((x) => x.userId !== user.id)
          : undefined;
      const other =
        c.kind === 'direct'
          ? person(
              otherMember
                ? profileOf(otherMember.userId)
                : { userId: '', ...FORMER_COLLEAGUE },
            )
          : null;
      const lastMessage = lastBy.get(c.id);
      return {
        id: c.id,
        kind: c.kind,
        name:
          c.kind === 'group'
            ? (c.name ?? 'Group chat')
            : (other?.name ?? FORMER_COLLEAGUE.name),
        avatarUrl: other?.avatarUrl ?? null,
        other,
        createdBy: c.createdBy,
        members: inChat.map((x) => ({
          ...person(profileOf(x.userId)),
          role: x.role,
          lastReadAt: x.lastReadAt,
        })),
        lastMessage: lastMessage
          ? {
              ...toMessage(lastMessage, lastFiles.get(lastMessage.id)),
              senderName: lastMessage.senderId
                ? profileOf(lastMessage.senderId).firstName
                : null,
            }
          : null,
        unread: unreadBy.get(c.id) ?? 0,
        muted: m.muted,
        lastReadAt: m.lastReadAt,
        updatedAt: c.lastMessageAt ?? c.createdAt,
      };
    });
  }
}
