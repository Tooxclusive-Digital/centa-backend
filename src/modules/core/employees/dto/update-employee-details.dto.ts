import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsDateString,
} from 'class-validator';

export enum EmploymentStatus {
  PROBATION = 'probation',
  ACTIVE = 'active',
  ON_LEAVE = 'on_leave',
  RESIGNED = 'resigned',
  TERMINATED = 'terminated',
  ONBOARDING = 'onboarding',
}

/** An empty choice clears what was there. */
const blankClears = ({ value }: { value: unknown }) =>
  value === '' ? null : value;

export class EmployeeProfileDto {
  @IsString()
  @IsNotEmpty()
  employeeNumber: string;

  // Not everyone has these yet: people can be added without them.
  @Transform(blankClears)
  @IsOptional()
  @IsString()
  departmentId?: string | null;

  @Transform(blankClears)
  @IsOptional()
  @IsString()
  locationId?: string | null;

  @Transform(blankClears)
  @IsOptional()
  @IsString()
  payGroupId?: string | null;

  @Transform(blankClears)
  @IsOptional()
  @IsString()
  jobRoleId?: string | null;

  @IsString()
  @IsNotEmpty()
  companyRoleId: string;

  @IsString()
  @IsOptional()
  costCenterId?: string | null;

  @IsEnum(EmploymentStatus)
  employmentStatus: EmploymentStatus;

  @IsDateString()
  employmentStartDate: string;

  @IsOptional()
  @IsDateString()
  employmentEndDate?: string;

  @IsBoolean()
  confirmed: boolean;
}
