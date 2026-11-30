import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

/** One CentaHR employee and the SalesCenta user they are. */
export class SalesCentaPairDto {
  @IsUUID()
  employeeId!: string;

  /** SalesCenta's user ID (a UUID there too). */
  @IsUUID()
  userId!: string;
}

export class ConfirmMatchesDto {
  @IsArray()
  @ArrayMaxSize(2000)
  @ValidateNested({ each: true })
  @Type(() => SalesCentaPairDto)
  links!: SalesCentaPairDto[];

  /** Left in CentaHR but still let in by SalesCenta: switch them off. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2000)
  @ValidateNested({ each: true })
  @Type(() => SalesCentaPairDto)
  switchOff?: SalesCentaPairDto[];
}

export class SuggestionsDto {
  /** The hire form's new person, or a bulk upload's new rows. */
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2000)
  @IsUUID('all', { each: true })
  employeeIds!: string[];
}

export class SalesCentaGrantDto {
  @IsUUID()
  employeeId!: string;

  @IsString()
  @MaxLength(100)
  roleName!: string;

  /** SalesCenta store IDs. Ignored with `allStores`. */
  @IsArray()
  @ArrayMaxSize(100)
  @IsUUID('all', { each: true })
  storeIds!: string[];

  /** Every store, including ones SalesCenta gains later. */
  @IsOptional()
  @IsBoolean()
  allStores?: boolean;
}

export class GrantAccessDto {
  @IsArray()
  @ArrayMaxSize(1000)
  @ValidateNested({ each: true })
  @Type(() => SalesCentaGrantDto)
  grants!: SalesCentaGrantDto[];

  /** Shown but left unticked: remembered as "doesn't use SalesCenta". */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(1000)
  @IsUUID('all', { each: true })
  declined?: string[];
}

export class ResolvePromptDto {
  @IsBoolean()
  accept!: boolean;
}

export class SetPatternDto {
  /** A SalesCenta role, or null for "doesn't use SalesCenta". */
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(100)
  roleName!: string | null;

  /** Forget the correction and learn from colleagues again. */
  @IsOptional()
  @IsBoolean()
  clear?: boolean;
}
