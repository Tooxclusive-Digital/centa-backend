import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class AvailabilityDto {
  @IsArray()
  @ArrayMaxSize(12)
  @IsUUID('all', { each: true })
  userIds!: string[];

  @IsDateString()
  start!: string;

  @IsDateString()
  end!: string;
}

export class IntegrationPreferencesDto {
  @IsOptional()
  @IsBoolean()
  slackDirectMessages?: boolean;
}

export class ConnectQueryDto {
  @IsOptional()
  @IsString()
  returnTo?: string;
}
