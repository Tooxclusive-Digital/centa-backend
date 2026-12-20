import { Module } from '@nestjs/common';

import { AwsService } from 'src/common/aws/aws.service';

import { ChatAttachmentsService } from './chat-attachments.service';
import { ChatPeopleService } from './chat-people.service';
import { ChatRealtimeService } from './chat-realtime.service';
import { ChatReportsService } from './chat-reports.service';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';

/** Staff chat: direct and group conversations, private to their members. */
@Module({
  controllers: [ChatController],
  providers: [
    ChatService,
    ChatPeopleService,
    ChatRealtimeService,
    ChatReportsService,
    ChatAttachmentsService,
    AwsService,
  ],
})
export class ChatModule {}
