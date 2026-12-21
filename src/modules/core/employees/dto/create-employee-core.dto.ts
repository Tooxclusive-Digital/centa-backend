import { Transform } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEmail,
  IsNumber,
  IsIn,
  IsBoolean,
  Matches,
  Min,
} from 'class-validator';

/** An empty field means "not given", never an empty value to save. */
export const blankIsMissing = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

const trimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export const NEW_HIRE_STATUSES = [
  'active',
  'probation',
  'on_leave',
  'onboarding',
] as const;

/**
 * Adding someone. Only their name, email and start date are needed: the rest
 * can be filled in later, by HR or by them.
 */
export class CreateEmployeeCoreDto {
  @Transform(trimmed)
  @IsNotEmpty({ message: 'Add their first name.' })
  @IsString()
  firstName: string;

  @Transform(trimmed)
  @IsNotEmpty({ message: 'Add their last name.' })
  @IsString()
  lastName: string;

  @Transform(trimmed)
  @IsEmail({}, { message: 'Add their work email address.' })
  email: string;

  @Matches(/^\d{4}-\d{2}-\d{2}/, { message: 'Add the date they start.' })
  employmentStartDate: string;

  /** Left out, the next free one is given (HR01, HR02, …). */
  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  employeeNumber?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  jobRoleId?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  departmentId?: string;

  /** Left out, the company's only pay group, if it has just one. */
  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  payGroupId?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  costCenterId?: string;

  /** Left out, the company's main location. */
  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  locationId?: string;

  /** Left out, Active. */
  @Transform(blankIsMissing)
  @IsOptional()
  @IsIn(NEW_HIRE_STATUSES)
  employmentStatus?: (typeof NEW_HIRE_STATUSES)[number];

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  probationEndDate?: string;

  /** Left out, it follows from the status: confirmed unless on probation or onboarding. */
  @IsOptional()
  @Transform(({ value }) =>
    value === '' || value == null
      ? undefined
      : value === true || value === 'true',
  )
  @IsBoolean()
  confirmed?: boolean;

  /** Their access role. Left out, Employee. */
  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  companyRoleId?: string;

  /** An access role by name ("employee", "manager"), when no id is given. */
  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  role?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  onboardingTemplateId?: string;

  /** Yearly, in naira. */
  @Transform(({ value }) =>
    value === '' || value == null ? undefined : Number(value),
  )
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  grossSalary?: number;
}
