import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateAnnouncementCommentDto {
  @IsString()
  comment: string;
}

export class ReportPostDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}
