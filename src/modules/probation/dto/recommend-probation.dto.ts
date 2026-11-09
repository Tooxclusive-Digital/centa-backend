import {
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class RecommendProbationDto {
  @IsIn(['confirm', 'extend', 'end'])
  recommendation: 'confirm' | 'extend' | 'end';

  /** Required when extending. */
  @IsOptional()
  @IsDateString()
  newEndDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  note?: string;
}
