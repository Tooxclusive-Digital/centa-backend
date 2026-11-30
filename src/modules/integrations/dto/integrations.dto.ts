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
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @IsUUID('all', { each: true })
  userIds?: string[];

  /** People by employee record, e.g. from an employee picker. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @IsUUID('all', { each: true })
  employeeIds?: string[];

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
