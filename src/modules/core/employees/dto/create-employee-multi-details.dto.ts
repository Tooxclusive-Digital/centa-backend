import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsDateString,
  IsIn,
  Length,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { encrypt } from 'src/utils/crypto.util';
import {
  blankIsMissing,
  CreateEmployeeCoreDto,
} from './create-employee-core.dto';

/** Encrypted for storage; an empty field stays out. */
const secret = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() ? encrypt(value.trim()) : undefined;

const yesNo = ({ value }: { value: unknown }) =>
  value === '' || value == null
    ? undefined
    : value === true || value === 'true';

/**
 * Adding someone with as much as HR knows. Everything past the name, email
 * and start date is optional: what's left out, the person can fill in
 * themselves.
 */
export class CreateEmployeeMultiDetailsDto extends CreateEmployeeCoreDto {
  // Personal
  @Transform(blankIsMissing)
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  phone?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsEnum(['male', 'female', 'other'])
  gender?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsEnum(['single', 'married', 'divorced'])
  maritalStatus?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  address?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  state?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  country?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  emergencyName?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  emergencyPhone?: string;

  // Pay
  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  @Length(3, 3)
  currency?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsIn(['Monthly', 'Biweekly', 'Weekly'])
  payFrequency?: 'Monthly' | 'Biweekly' | 'Weekly';

  @IsOptional()
  @Transform(yesNo)
  @IsBoolean()
  applyNHf?: boolean;

  // Dependent (one)
  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  name?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsString()
  relationship?: string;

  @Transform(blankIsMissing)
  @IsOptional()
  @IsDateString()
  dependentDob?: string;

  @IsOptional()
  @Transform(yesNo)
  @IsBoolean()
  isBeneficiary?: boolean;

  // Bank, tax and pension: stored encrypted.
  @IsOptional()
  @Transform(secret, { toClassOnly: true })
  @IsString()
  bankName?: string;

  @IsOptional()
  @Transform(secret, { toClassOnly: true })
  @IsString()
  bankAccountNumber?: string;

  @IsOptional()
  @Transform(secret, { toClassOnly: true })
  @IsString()
  bankBranch?: string;

  @IsOptional()
  @Transform(secret, { toClassOnly: true })
  @IsString()
  bankAccountName?: string;

  @IsOptional()
  @Transform(secret, { toClassOnly: true })
  @IsString()
  tin?: string;

  @IsOptional()
  @Transform(secret, { toClassOnly: true })
  @IsString()
  pensionPin?: string;

  @IsOptional()
  @Transform(secret, { toClassOnly: true })
  @IsString()
  nhfNumber?: string;
}
