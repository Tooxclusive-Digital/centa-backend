import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

export class CalibrateDto {
  /** The new score. Null puts back the reviewer's original. */
  @ValidateIf((_, value) => value !== null)
  @IsInt()
  @Min(0)
  @Max(100)
  score: number | null;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  reason?: string;
}
