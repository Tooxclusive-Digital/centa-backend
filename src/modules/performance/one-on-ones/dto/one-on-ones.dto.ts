import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsNotEmpty,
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
}

export class UpdateOneOnOneDto {
  @IsOptional()
  @IsDateString()
  scheduledFor?: string;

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
