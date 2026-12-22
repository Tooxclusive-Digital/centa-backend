import { Injectable, Logger } from '@nestjs/common';

import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';

/** Where a chat's push opens in the app. */
export const CHAT_SCREEN = '/screens/dashboard/messages/conversation';

/** Each person's own private channel; only they can join it. */
export const chatChannel = (userId: string) => `private-chat-${userId}`;

/**
 * - `message`: a new message, `{ conversationId, message, sender }`.
 * - `message-updated`: edited or deleted, `{ conversationId, message }`.
 * - `read`: someone read up to a time, `{ conversationId, userId, lastReadAt }`.
 * - `conversation`: created, renamed or people changed, `{ conversationId }`.
 * - `blocks`: you blocked or unblocked someone, on another device.
 */
export type ChatEvent =
  | 'message'
  | 'message-updated'
  | 'read'
  | 'conversation'
  | 'blocks';

// Pusher refuses events over 10KB; a long message makes the app fetch it.
const MAX_EVENT_BYTES = 9000;
const MAX_PUSH_BODY = 180;

/**
 * Live updates through Pusher and pushes to phones. Neither can fail the
 * request that caused them: a message is saved whether or not they go out.
 */
@Injectable()
export class ChatRealtimeService {
  private readonly logger = new Logger(ChatRealtimeService.name);

  constructor(
    private readonly pusher: PusherService,
    private readonly push: PushNotificationService,
  ) {}

  emit(
    userIds: string[],
    event: ChatEvent,
    data: { conversationId?: string } & Record<string, unknown>,
  ) {
    const ids = [...new Set(userIds)];
    if (!ids.length) return;
    const payload =
      Buffer.byteLength(JSON.stringify(data)) > MAX_EVENT_BYTES
        ? { conversationId: data.conversationId, refetch: true }
        : data;
    void Promise.resolve(
      this.pusher.triggerMany(ids.map(chatChannel), event, payload),
    ).catch((error: unknown) =>
      this.logger.warn(`Chat ${event} event failed: ${String(error)}`),
    );
  }

  notify(
    employeeIds: string[],
    title: string,
    body: string,
    conversationId: string,
  ) {
    const ids = [...new Set(employeeIds)];
    if (!ids.length) return;
    const text =
      body.length > MAX_PUSH_BODY
        ? `${body.slice(0, MAX_PUSH_BODY - 1)}…`
        : body;
    void Promise.resolve(
      this.push.sendToEmployees(ids, title, text, {
        route: CHAT_SCREEN,
        params: { id: conversationId },
        type: 'chat',
        conversationId,
      }),
    ).catch((error: unknown) =>
      this.logger.warn(`Chat push failed: ${String(error)}`),
    );
  }

  authorize(socketId: string, channel: string) {
    return this.pusher.authorizeChannel(socketId, channel);
  }
}
