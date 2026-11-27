import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { PLAN_MODULES } from '../plan-modules';

const CYCLES = ['monthly', 'quarterly', 'semiannual', 'annual'] as const;
const STATUSES = ['trialing', 'active', 'past_due', 'cancelled'] as const;

/** A platform admin changing a company's subscription. */
export class UpdateSubscriptionDto {
  /** The plan's key, such as "growth". */
  @IsOptional()
  @IsString()
  @MaxLength(50)
  planKey?: string;

  @IsOptional()
  @IsIn(CYCLES)
  billingCycle?: (typeof CYCLES)[number];

  /** An agreed amount per cycle, in naira. Null goes back to the plan price. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  amountNGN?: number | null;

  /** A new trial end, to extend or shorten a trial. */
  @IsOptional()
  @IsDateString()
  trialEndsAt?: string;

  @IsOptional()
  @IsIn(STATUSES)
  status?: (typeof STATUSES)[number];
}

/** A transfer has arrived: start the next period. */
export class RecordPaymentDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  planKey?: string;

  @IsOptional()
  @IsIn(CYCLES)
  billingCycle?: (typeof CYCLES)[number];

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  amountNGN?: number | null;
}

/** A platform admin changing a plan for everyone on it. */
export class UpdatePlanDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  rank?: number;

  /** Naira per active employee per month. Null: priced by agreement. */
  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pricePerEmployeeNGN?: number | null;

  @IsOptional()
  @ValidateIf((_, v) => v !== null)
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minimumMonthlyNGN?: number | null;

  @IsOptional()
  @IsArray()
  @IsIn(PLAN_MODULES, { each: true })
  modules?: string[];

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
