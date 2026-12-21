import { IsBoolean, IsOptional } from 'class-validator';

/** The switches are saved one at a time. */
export class UpdateFeedbackSettingsDto {
  @IsOptional()
  @IsBoolean()
  enableEmployeeFeedback?: boolean;

  @IsOptional()
  @IsBoolean()
  enableManagerFeedback?: boolean;

  @IsOptional()
  @IsBoolean()
  allowAnonymous?: boolean;
}
