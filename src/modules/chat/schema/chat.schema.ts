import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  announcementComments,
  announcements,
  companies,
  users,
} from 'src/drizzle/schema';

/**
 * Staff chat. Only the people in a conversation can read it: nothing here is
 * shown to admins, and support sessions can't open it. A reported message is
 * copied to `chat_message_reports`, which is all HR sees, with any photos or
 * documents it carried.
 */
export const CHAT_KINDS = ['direct', 'group'] as const;
export type ChatKind = (typeof CHAT_KINDS)[number];

export const chatConversations = pgTable(
  'chat_conversations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    kind: varchar('kind', { length: 10 }).$type<ChatKind>().notNull(),
    // Groups only; a direct chat is named after the other person.
    name: varchar('name', { length: 80 }),
    // Direct chats only: the two user ids, sorted, so a pair has one chat.
    directKey: varchar('direct_key', { length: 80 }),
    createdBy: uuid('created_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    lastMessageAt: timestamp('last_message_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    index('chat_conversations_company_id_idx').on(t.companyId),
    uniqueIndex('chat_conversations_direct_key_uq').on(
      t.companyId,
      t.directKey,
    ),
  ],
);

export const chatMembers = pgTable(
  'chat_members',
  {
    conversationId: uuid('conversation_id')
      .references(() => chatConversations.id, { onDelete: 'cascade' })
      .notNull(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    // 'owner' started the group; anyone in it can add people or rename it.
    role: varchar('role', { length: 10 }).notNull().default('member'),
    // Members read from when they joined, not before.
    joinedAt: timestamp('joined_at').notNull().defaultNow(),
    // Left or removed. The row stays so their messages keep a name.
    leftAt: timestamp('left_at'),
    // Read up to here: unread counts and "Seen".
    lastReadAt: timestamp('last_read_at'),
    muted: boolean('muted').notNull().default(false),
  },
  (t) => [
    primaryKey({ columns: [t.conversationId, t.userId] }),
    index('chat_members_user_id_idx').on(t.userId),
  ],
);

export const chatMessages = pgTable(
  'chat_messages',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    conversationId: uuid('conversation_id')
      .references(() => chatConversations.id, { onDelete: 'cascade' })
      .notNull(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    senderId: uuid('sender_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    // 'system' lines say who joined, left or renamed a group.
    kind: varchar('kind', { length: 10 }).notNull().default('text'),
    body: text('body').notNull(),
    // Set by the sender's device, so a retried send isn't posted twice.
    clientId: varchar('client_id', { length: 64 }),
    editedAt: timestamp('edited_at'),
    // A deleted message keeps its place; its text is cleared.
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    index('chat_messages_conversation_created_idx').on(
      t.conversationId,
      t.createdAt,
    ),
    uniqueIndex('chat_messages_client_id_uq').on(
      t.conversationId,
      t.senderId,
      t.clientId,
    ),
  ],
);

/**
 * Photos and documents sent in a chat. The files are private: they open
 * through short-lived signed links given only to people in the chat. A file
 * is uploaded first and joins its message when that's sent.
 */
export const chatAttachments = pgTable(
  'chat_attachments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    conversationId: uuid('conversation_id')
      .references(() => chatConversations.id, { onDelete: 'cascade' })
      .notNull(),
    // Empty until the message carrying it is sent.
    messageId: uuid('message_id').references(() => chatMessages.id, {
      onDelete: 'cascade',
    }),
    uploadedBy: uuid('uploaded_by')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    storageKey: text('storage_key').notNull(),
    fileName: varchar('file_name', { length: 200 }).notNull(),
    contentType: varchar('content_type', { length: 120 }).notNull(),
    size: integer('size').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    index('chat_attachments_message_id_idx').on(t.messageId),
    index('chat_attachments_conversation_id_idx').on(
      t.conversationId,
      t.uploadedBy,
    ),
  ],
);

/** What a report is about. */
export const REPORT_KINDS = ['message', 'person', 'comment', 'post'] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];

/**
 * Reports to HR: a chat message, a comment or post in the feed, or a person.
 * Named for messages, which came first.
 */
export const chatMessageReports = pgTable(
  'chat_message_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    kind: varchar('kind', { length: 10 })
      .$type<ReportKind>()
      .notNull()
      .default('message'),
    // Set for a message, a comment or a post; a person has none of them.
    messageId: uuid('message_id').references(() => chatMessages.id, {
      onDelete: 'cascade',
    }),
    commentId: uuid('comment_id').references(() => announcementComments.id, {
      onDelete: 'set null',
    }),
    // The post itself, or the one a comment is on.
    announcementId: uuid('announcement_id').references(() => announcements.id, {
      onDelete: 'set null',
    }),
    reportedBy: uuid('reported_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    reason: varchar('reason', { length: 500 }),
    // What it said when reported, so editing or deleting it later doesn't
    // hide it from HR. This copy is all HR sees of a chat. Empty for a person.
    body: text('body').notNull(),
    // Who it's about: whoever wrote it, or the person reported.
    senderId: uuid('sender_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    // When it was written; a person has no time.
    messageSentAt: timestamp('message_sent_at'),
    status: varchar('status', { length: 10 }).notNull().default('open'),
    resolvedBy: uuid('resolved_by').references(() => users.id, {
      onDelete: 'set null',
    }),
    resolvedAt: timestamp('resolved_at'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    index('chat_message_reports_company_id_idx').on(t.companyId, t.status),
    uniqueIndex('chat_message_reports_once_uq').on(t.messageId, t.reportedBy),
    uniqueIndex('chat_message_reports_comment_once_uq').on(
      t.commentId,
      t.reportedBy,
    ),
  ],
);

/**
 * People someone has blocked: neither can message the other directly.
 * Private to whoever did it; nobody else is told, HR included.
 */
export const chatBlocks = pgTable(
  'chat_blocks',
  {
    blockerId: uuid('blocker_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    blockedId: uuid('blocked_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.blockerId, t.blockedId] }),
    index('chat_blocks_blocked_id_idx').on(t.blockedId),
  ],
);

/** Who has agreed to which version of the rules for messages and comments. */
export const chatRulesAccepted = pgTable(
  'chat_rules_accepted',
  {
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    version: integer('version').notNull(),
    acceptedAt: timestamp('accepted_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.version] })],
);
