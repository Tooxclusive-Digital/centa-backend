import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import {
  LEARNING_AUDIENCES,
  type LearningAudience,
} from '../schema/learning.schema';

export class AssignCoursesDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  slugs!: string[];

  @IsIn(LEARNING_AUDIENCES)
  audience!: LearningAudience;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(200)
  @IsUUID('all', { each: true })
  jobRoleIds?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2000)
  @IsUUID('all', { each: true })
  employeeIds?: string[];

  /** Days from when each person gets it. */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(365)
  dueDays?: number;

  /** Or the same date for everyone. */
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'dueOn must be a date' })
  dueOn?: string;

  @IsBoolean()
  remind!: boolean;

  @IsBoolean()
  askAgain!: boolean;
}

export class OpenCourseDto {
  /** Whether staff can start it themselves. */
  @IsBoolean()
  open!: boolean;
}

export class GiveCertificatesDto {
  /** Whether finishing it earns a certificate. */
  @IsBoolean()
  on!: boolean;
}

export class LessonRulesDto {
  @IsString()
  @MaxLength(12)
  code!: string;

  /** By blank; the service checks the keys against the lesson. */
  @IsObject()
  values!: Record<string, string>;
}

export class SaveRulesDto {
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => LessonRulesDto)
  lessons!: LessonRulesDto[];
}

export class RemindDto {
  /** Everyone who hasn't finished, when left out. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2000)
  @IsUUID('all', { each: true })
  employeeIds?: string[];
}

export class AnswerDto {
  @IsString()
  @MaxLength(16)
  question!: string;

  @IsInt()
  @Min(0)
  @Max(9)
  choice!: number;
}

export class SuggestCourseDto {
  @IsString()
  @MinLength(3)
  @MaxLength(1000)
  message!: string;
}

export class CertificatesQueryDto {
  @IsOptional()
  @IsUUID()
  employeeId?: string;
}
