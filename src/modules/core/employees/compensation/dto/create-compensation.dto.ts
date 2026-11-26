import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  Length,
  IsIn,
  IsNumber,
  Min,
} from 'class-validator';

export class CreateCompensationDto {
  @IsString()
  @IsOptional()
  effectiveDate!: string; // ISO 8601 date when this salary takes effect

  @Type(() => Number) // ← coerce to number
  @IsNumber({ maxDecimalPlaces: 2 }) // ← now we’ll get a real number
  grossSalary!: number; // e.g. "500000.00"

  /** Rent paid in a year, for PAYE rent relief. */
  @Type(() => Number)
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  annualRent?: number;

  @Length(3, 3)
  @IsOptional()
  @IsIn(['NGN', 'USD', 'EUR', 'GBP', 'KES', 'ZAR'])
  currency?: string = 'NGN';

  @IsNotEmpty()
  @IsOptional()
  @IsIn(['Monthly', 'Biweekly', 'Weekly'])
  payFrequency!: 'Monthly' | 'Biweekly' | 'Weekly';
}
