import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';

/** Quick feedback: a message to a colleague, about a task or in general. */
export class GiveFeedbackDto {
  /** Who it's for. Taken from the request when answering one. */
  @IsOptional()
  @IsUUID()
  recipientId?: string;

  @IsString()
  @Length(1, 2000)
  body: string;

  /** Praise, or something to work on. */
  @IsOptional()
  @IsIn(['praise', 'improve'])
  kind?: 'praise' | 'improve';

  /** The task it's about. */
  @IsOptional()
  @IsUUID()
  goalId?: string;

  @IsOptional()
  @IsBoolean()
  isAnonymous?: boolean;

  /** Just them, or them and their manager (the default). */
  @IsOptional()
  @IsIn(['private', 'person_managers'])
  shareScope?: 'private' | 'person_managers';

  /** The request this answers, if any. */
  @IsOptional()
  @IsUUID()
  requestId?: string;
}

/** Asking up to three colleagues for feedback on a task of yours. */
export class AskForFeedbackDto {
  @IsUUID()
  goalId: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(3)
  @IsUUID('all', { each: true })
  responderIds: string[];

  @IsOptional()
  @IsString()
  @Length(0, 500)
  message?: string;
}
