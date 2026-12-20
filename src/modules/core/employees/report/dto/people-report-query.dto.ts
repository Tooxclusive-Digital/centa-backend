import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Matches, Max, Min } from 'class-validator';

/** Narrowing for every people report. Only what's sent applies. */
export class PeopleReportQueryDto {
  @IsOptional() @IsUUID() departmentId?: string;
  @IsOptional() @IsUUID() locationId?: string;

  /** How many months back the trend goes (3 to 36). */
  @IsOptional() @Type(() => Number) @IsInt() @Min(3) @Max(36) months?: number;

  /** Joiners and leavers: the range, as YYYY-MM-DD. */
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) from?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) to?: string;
}
