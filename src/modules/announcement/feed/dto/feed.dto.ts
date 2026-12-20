import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

/** The company's feed switches. Only what's sent changes. */
export class UpdateFeedSettingsDto {
  @IsOptional() @IsBoolean() birthdays?: boolean;
  @IsOptional() @IsBoolean() anniversaries?: boolean;
  @IsOptional() @IsBoolean() welcomes?: boolean;
  @IsOptional() @IsBoolean() shoutouts?: boolean;
}

/** A person's own choices about the feed. */
export class UpdateMyFeedDto {
  /** Keep my birthday off the feed, Home and team lists. */
  @IsBoolean() hideBirthday: boolean;
}

export class CreateCompanyValueDto {
  @IsString() @Length(1, 60) name: string;
  @IsOptional() @IsString() @MaxLength(200) description?: string;
}

export class UpdateCompanyValueDto {
  @IsOptional() @IsString() @Length(1, 60) name?: string;
  @IsOptional() @IsString() @MaxLength(200) description?: string;
  @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

/** Thanking a colleague in front of everyone. */
export class GiveShoutoutDto {
  @IsUUID() recipientId: string;
  /** One of the company's values, if it fits. */
  @IsOptional() @IsUUID() valueId?: string;
  @IsString() @Length(1, 500) message: string;
}

/** A period for the shoutouts report, as YYYY-MM-DD. */
export class CultureReportQueryDto {
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) from?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) to?: string;
}
