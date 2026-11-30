import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  Max,
  Min,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateOneOnOneDto {
  @IsUUID()
  reportEmployeeId: string;

  @IsDateString()
  scheduledFor: string;

  /** Minutes; 30 when not given. */
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(480)
  durationMins?: number;
}

export class UpdateOneOnOneDto {
  @IsOptional()
  @IsDateString()
  scheduledFor?: string;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(480)
  durationMins?: number;

  @IsOptional()
  @IsIn(['scheduled', 'completed', 'cancelled'])
  status?: 'scheduled' | 'completed' | 'cancelled';

  @IsOptional()
  @IsString()
  @MaxLength(20000)
  sharedNotes?: string;
}

export class AddAgendaItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  body: string;

  @IsOptional()
  @IsUUID()
  goalId?: string;
}

export class UpdateAgendaItemDto {
  @IsBoolean()
  isDone: boolean;
}

export class SavePrivateNoteDto {
  @IsString()
  @MaxLength(20000)
  body: string;
}
