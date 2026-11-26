import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class OffboardingChecklistItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isAssetReturnStep?: boolean;

  @IsOptional()
  @IsIn(['hr', 'manager'])
  assignee?: 'hr' | 'manager';

  /** Days from the last day it's due: -3 is three days before. Empty: on the last day. */
  @IsOptional()
  @IsInt()
  @Min(-365)
  @Max(365)
  dueOffsetDays?: number | null;
}

/** A task added to one person's offboarding. */
export class AddOffboardingTaskDto extends OffboardingChecklistItemDto {}

export class SetOffboardingTaskDto {
  @IsBoolean()
  completed!: boolean;
}
