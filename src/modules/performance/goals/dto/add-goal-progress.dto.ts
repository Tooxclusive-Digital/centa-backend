import {
  IsInt,
  Min,
  Max,
  IsOptional,
  IsString,
  Length,
  IsNumber,
  ValidateIf,
} from 'class-validator';

export class AddGoalProgressDto {
  /** For a milestone task, how far along it is. */
  @ValidateIf((o) => o.value === undefined || o.value === null)
  @IsInt()
  @Min(0)
  @Max(100)
  progress?: number;

  /** For a measured task, the actual value so far; progress follows from it. */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  value?: number | null;

  @IsOptional()
  @IsString()
  @Length(0, 1000)
  note?: string;
}
