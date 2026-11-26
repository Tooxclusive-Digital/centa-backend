import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';

export class CreateOffboardingBeginDto {
  @IsUUID()
  employeeId!: string;

  @IsUUID()
  terminationType!: string;

  @IsUUID()
  terminationReason!: string;

  /** The last day of employment, yyyy-mm-dd. */
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}/, {
    message: 'terminationDate must be yyyy-mm-dd',
  })
  terminationDate!: string;

  @IsBoolean()
  @IsOptional()
  eligibleForRehire?: boolean; // defaults true

  /** Checklist templates to give this offboarding. With them it starts straight away. */
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  checklistItemIds?: string[];

  @IsOptional()
  @IsString()
  notes?: string;
}
