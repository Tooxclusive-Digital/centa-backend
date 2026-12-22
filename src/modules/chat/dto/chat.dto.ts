import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/** Everyone in a group, you included. */
export const MAX_GROUP_MEMBERS = 200;
export const MAX_MESSAGE_LENGTH = 4000;

export class ChatPeopleQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export class StartDirectChatDto {
  @IsUUID()
  userId!: string;
}

export class CreateGroupChatDto {
  @IsString()
  @MaxLength(80)
  name!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_GROUP_MEMBERS - 1)
  @IsUUID('all', { each: true })
  userIds!: string[];
}

export class RenameChatDto {
  @IsString()
  @MaxLength(80)
  name!: string;
}

export class AddChatMembersDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(MAX_GROUP_MEMBERS - 1)
  @IsUUID('all', { each: true })
  userIds!: string[];
}

export class MuteChatDto {
  @IsBoolean()
  muted!: boolean;
}

export class ChatMessagesQueryDto {
  /** The oldest message already shown: the page before it. */
  @IsOptional()
  @IsUUID()
  before?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class SendChatMessageDto {
  /** Can be empty when the message carries files. */
  @IsOptional()
  @IsString()
  @MaxLength(MAX_MESSAGE_LENGTH)
  body?: string;

  /** Files uploaded to this chat first, in the order to show them. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsUUID('all', { each: true })
  attachmentIds?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(64)
  clientId?: string;
}

/** A photo or document, as a data URL, before the message carrying it is sent. */
export class UploadChatAttachmentDto {
  @IsString()
  @MaxLength(10 * 1024 * 1024)
  file!: string;

  @IsString()
  @MaxLength(200)
  fileName!: string;
}

export class EditChatMessageDto {
  @IsString()
  @MaxLength(MAX_MESSAGE_LENGTH)
  body!: string;
}

export class ReportChatMessageDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

export class ReportPersonDto {
  /** Needed: with no message to go by, it's all HR has. */
  @IsString()
  @MaxLength(500)
  reason!: string;
}

export class BlockPersonDto {
  @IsUUID()
  userId!: string;
}

export class AcceptChatRulesDto {
  @IsInt()
  @Min(1)
  version!: number;
}

export class ChatReportsQueryDto {
  @IsOptional()
  @IsIn(['open', 'resolved', 'all'])
  status?: 'open' | 'resolved' | 'all';
}

export class UpdateChatReportDto {
  @IsIn(['open', 'resolved'])
  status!: 'open' | 'resolved';
}

/** pusher-js asks to join a private channel with these. */
export class ChatRealtimeAuthDto {
  @IsString()
  @MaxLength(100)
  socketId!: string;

  @IsString()
  @MaxLength(200)
  channelName!: string;
}
