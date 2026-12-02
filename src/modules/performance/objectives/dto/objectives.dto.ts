import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateObjectiveDto {
  @IsUUID()
  cycleId: string;

  @IsIn(['company', 'team'])
  level: 'company' | 'team';

  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;
}

export class UpdateObjectiveDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  /** For a team objective: the company objective it supports, or null for none. */
  @IsOptional()
  @IsUUID()
  parentId?: string | null;
}
