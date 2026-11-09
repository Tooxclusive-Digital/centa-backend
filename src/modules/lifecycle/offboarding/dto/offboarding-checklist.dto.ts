import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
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
}
