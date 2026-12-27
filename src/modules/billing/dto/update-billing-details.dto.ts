import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

const blankToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? null : value;

/** Who gets the company's billing emails, and what goes on its receipts. */
export class UpdateBillingDetailsDto {
  @IsOptional()
  @Transform(blankToNull)
  @IsEmail({}, { message: 'Enter a valid billing email.' })
  @MaxLength(255)
  billingEmail?: string | null;

  @IsOptional()
  @Transform(blankToNull)
  @IsString()
  @MaxLength(255)
  billingContactName?: string | null;

  @IsOptional()
  @Transform(blankToNull)
  @IsString()
  @MaxLength(20)
  billingPhone?: string | null;

  @IsOptional()
  @Transform(blankToNull)
  @IsString()
  @MaxLength(500)
  billingAddress?: string | null;

  @IsOptional()
  @Transform(blankToNull)
  @IsString()
  @MaxLength(50)
  billingTaxId?: string | null;
}
