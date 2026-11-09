import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateCorrectionDto {
  /** The day, as YYYY-MM-DD. */
  @IsDateString()
  workDate: string;

  @IsOptional()
  @IsDateString()
  clockIn?: string;

  @IsOptional()
  @IsDateString()
  clockOut?: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  reason: string;
}
