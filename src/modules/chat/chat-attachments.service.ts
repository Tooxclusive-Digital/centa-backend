import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { and, eq, inArray, isNull, lt } from 'drizzle-orm';

import { AwsService } from 'src/common/aws/aws.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';

import { chatAttachments } from './schema/chat.schema';

type AttachmentRow = typeof chatAttachments.$inferSelect;

/** The most a file can weigh. Sent as base64, it must fit the 10 MB body limit. */
export const MAX_ATTACHMENT_BYTES = 7 * 1024 * 1024;
export const MAX_ATTACHMENTS = 10;

/** Photos show in the chat; everything else is a file to open. */
const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
};
const FILE_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'docx',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation':
    'pptx',
  'text/csv': 'csv',
  'text/plain': 'txt',
};

/** Links in a page of messages last an hour; a refetch gets new ones. */
const LINK_SECONDS = 60 * 60;
/** Files attached but never sent are cleared after a day. */
const UNSENT_MS = 24 * 60 * 60 * 1000;

export type ChatAttachment = {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  kind: 'image' | 'file';
  /** A signed link, good for an hour. */
  url: string;
};

const startsWith = (body: Buffer, bytes: number[], at = 0) =>
  bytes.every((b, i) => body[at + i] === b);

/** The file's first bytes match its stated type. Text types can't be checked. */
function looksLike(contentType: string, body: Buffer) {
  switch (IMAGE_TYPES[contentType] ?? FILE_TYPES[contentType]) {
    case 'jpg':
      return startsWith(body, [0xff, 0xd8, 0xff]);
    case 'png':
      return startsWith(body, [0x89, 0x50, 0x4e, 0x47]);
    case 'gif':
      return startsWith(body, [0x47, 0x49, 0x46, 0x38]);
    case 'webp':
      return (
        startsWith(body, [0x52, 0x49, 0x46, 0x46]) &&
        startsWith(body, [0x57, 0x45, 0x42, 0x50], 8)
      );
    case 'pdf':
      return startsWith(body, [0x25, 0x50, 0x44, 0x46]);
    case 'docx':
    case 'xlsx':
    case 'pptx':
      return startsWith(body, [0x50, 0x4b, 0x03, 0x04]);
    case 'doc':
    case 'xls':
    case 'ppt':
      return startsWith(body, [0xd0, 0xcf, 0x11, 0xe0]);
    default:
      return true;
  }
}

/** A file name safe to store and to offer back: no paths, no odd characters. */
function tidyName(raw: string, extension: string) {
  const base = raw.trim().split(/[\\/]/).pop() ?? '';
  const name = base.replace(/[\u0000-\u001f"<>|*?]+/g, '').slice(0, 150);
  const fallback = extension === 'jpg' ? 'photo' : 'file';
  const kept = name || fallback;
  return kept.toLowerCase().endsWith(`.${extension}`)
    ? kept
    : `${kept}.${extension}`;
}

/** Splits a data URL into its type and bytes, or says what's wrong. */
export function decodeAttachment(dataUrl: string) {
  const match = /^data:([^;,]+);base64,(.+)$/s.exec(dataUrl ?? '');
  if (!match) throw new BadRequestException('The file could not be read.');
  // Some phones label photos "image/jpg".
  const stated = match[1].toLowerCase();
  const contentType = stated === 'image/jpg' ? 'image/jpeg' : stated;
  const extension = IMAGE_TYPES[contentType] ?? FILE_TYPES[contentType];
  if (!extension) {
    throw new BadRequestException(
      'Send a photo (JPG, PNG, GIF or WebP) or a PDF, Word, Excel, PowerPoint, CSV or text file.',
    );
  }
  const body = Buffer.from(match[2], 'base64');
  if (!body.length) throw new BadRequestException('The file is empty.');
  if (body.length > MAX_ATTACHMENT_BYTES) {
    throw new BadRequestException('Files can be up to 7 MB.');
  }
  if (!looksLike(contentType, body)) {
    throw new BadRequestException('That file isn’t what its type says.');
  }
  return { contentType, extension, body };
}

/**
 * Stores chat files privately and hands out short-lived links to them. Who
 * may see a file is decided by ChatService, before anything here is called.
 */
@Injectable()
export class ChatAttachmentsService {
  private readonly logger = new Logger(ChatAttachmentsService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly aws: AwsService,
  ) {}

  async upload(
    user: User,
    conversationId: string,
    file: string,
    rawName: string,
  ) {
    const { contentType, extension, body } = decodeAttachment(file);
    const fileName = tidyName(rawName, extension);
    // No chat id in the key: HR sees reported files' links, never which chat.
    const key = `chat/${user.companyId}/${randomUUID()}.${extension}`;

    await this.clearUnsent(user, conversationId);
    await this.aws.uploadPrivateFile(key, body, contentType);
    try {
      const [row] = await this.db
        .insert(chatAttachments)
        .values({
          companyId: user.companyId,
          conversationId,
          uploadedBy: user.id,
          storageKey: key,
          fileName,
          contentType,
          size: body.length,
          createdAt: new Date(),
        })
        .returning();
      return this.describe(row);
    } catch (error) {
      // Don't leave a file behind that nothing points to.
      await this.aws.deleteFile(key).catch(() => undefined);
      throw error;
    }
  }

  /** Your files for this chat, not yet sent: all of them, or it's refused. */
  async unsent(user: User, conversationId: string, ids: string[]) {
    const unique = [...new Set(ids)];
    if (!unique.length) return [];
    if (unique.length > MAX_ATTACHMENTS) {
      throw new BadRequestException(
        `Send up to ${MAX_ATTACHMENTS} files at a time.`,
      );
    }
    const rows = await this.db
      .select()
      .from(chatAttachments)
      .where(
        and(
          inArray(chatAttachments.id, unique),
          eq(chatAttachments.conversationId, conversationId),
          eq(chatAttachments.uploadedBy, user.id),
          isNull(chatAttachments.messageId),
        ),
      );
    if (rows.length !== unique.length) {
      throw new BadRequestException(
        'Some files are no longer there. Attach them again.',
      );
    }
    // In the order they were attached.
    return unique.map((id) => rows.find((r) => r.id === id)!);
  }

  async attach(ids: string[], messageId: string) {
    if (!ids.length) return;
    await this.db
      .update(chatAttachments)
      .set({ messageId })
      .where(
        and(
          inArray(chatAttachments.id, ids),
          isNull(chatAttachments.messageId),
        ),
      );
  }

  /** Each message's files, with fresh links. Deleted messages have none. */
  forMessages(messages: { id: string; deletedAt: Date | null }[]) {
    return this.byMessage(
      messages.filter((m) => !m.deletedAt).map((m) => m.id),
    );
  }

  /** For HR: a reported message's files, kept even if it was later deleted. */
  forReports(messageIds: string[]) {
    return this.byMessage(messageIds);
  }

  async find(companyId: string, attachmentId: string) {
    const [row] = await this.db
      .select()
      .from(chatAttachments)
      .where(
        and(
          eq(chatAttachments.id, attachmentId),
          eq(chatAttachments.companyId, companyId),
        ),
      );
    return row;
  }

  /**
   * A deleted message's files go too, unless someone reported it: then HR
   * still needs them, and they stay (hidden from the chat).
   */
  async discard(messageId: string, keepForHr: boolean) {
    if (keepForHr) return;
    const rows = await this.db
      .delete(chatAttachments)
      .where(eq(chatAttachments.messageId, messageId))
      .returning();
    await this.deleteFiles(rows);
  }

  async describe(row: AttachmentRow): Promise<ChatAttachment> {
    const image = Boolean(IMAGE_TYPES[row.contentType]);
    // Photos and PDFs open in the browser; the rest download, by name.
    const how =
      image || row.contentType === 'application/pdf' ? 'inline' : 'attachment';
    const ascii = row.fileName
      .replace(/[^\x20-\x7e]/g, '_')
      .replace(/["\\]/g, '');
    return {
      id: row.id,
      fileName: row.fileName,
      contentType: row.contentType,
      size: row.size,
      kind: image ? 'image' : 'file',
      url: await this.aws.getSignedUrl(row.storageKey, {
        expiresIn: LINK_SECONDS,
        disposition: `${how}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(row.fileName)}`,
      }),
    };
  }

  private async byMessage(messageIds: string[]) {
    const grouped = new Map<string, ChatAttachment[]>();
    if (!messageIds.length) return grouped;
    const rows = await this.db
      .select()
      .from(chatAttachments)
      .where(inArray(chatAttachments.messageId, messageIds))
      .orderBy(chatAttachments.createdAt);
    for (const row of rows) {
      const list = grouped.get(row.messageId!) ?? [];
      list.push(await this.describe(row));
      grouped.set(row.messageId!, list);
    }
    return grouped;
  }

  /** Your files in this chat that were never sent, from over a day ago. */
  private async clearUnsent(user: User, conversationId: string) {
    const rows = await this.db
      .delete(chatAttachments)
      .where(
        and(
          eq(chatAttachments.conversationId, conversationId),
          eq(chatAttachments.uploadedBy, user.id),
          isNull(chatAttachments.messageId),
          lt(chatAttachments.createdAt, new Date(Date.now() - UNSENT_MS)),
        ),
      )
      .returning();
    await this.deleteFiles(rows);
  }

  private async deleteFiles(rows: AttachmentRow[]) {
    for (const row of rows) {
      await this.aws.deleteFile(row.storageKey).catch((error) => {
        this.logger.warn(`Chat file not deleted: ${String(error)}`);
      });
    }
  }
}
