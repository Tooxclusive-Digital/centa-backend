import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export { RecordPaymentDto } from './platform-subscription.dto';

/** What the plan and checkout pages offer. */
const OFFERED = ['monthly', 'quarterly', 'semiannual', 'annual'] as const;
type Cycle = (typeof OFFERED)[number];

const trimmed = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || undefined : value;

/** Paying for a plan, or for the next period of the one they have. */
export class CheckoutDto {
  /** Pay for the next period as it stands. No plan or cycle needed. */
  @IsOptional()
  @IsBoolean()
  renew?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  planKey?: string;

  @IsOptional()
  @IsIn(OFFERED)
  billingCycle?: Cycle;

  @IsIn(['card', 'transfer'])
  method: 'card' | 'transfer';

  /** Save the card and charge it on each due date. */
  @IsOptional()
  @IsBoolean()
  autoPay?: boolean;

  @IsOptional()
  @Transform(trimmed)
  @IsEmail({}, { message: 'Enter a valid email for the receipt.' })
  @MaxLength(255)
  receiptEmail?: string;

  /** Banks ask for one before they open an account number. */
  @IsOptional()
  @Transform(trimmed)
  @Matches(/^\+?[\d ()-]{7,20}$/, { message: 'Enter a valid phone number.' })
  phone?: string;
}

/** Moving down, or to a shorter cycle, when the paid period ends. */
export class ChangePlanDto {
  @IsString()
  @MaxLength(50)
  planKey: string;

  @IsIn(OFFERED)
  billingCycle: Cycle;

  @IsOptional()
  @Transform(trimmed)
  @IsString()
  @MaxLength(255)
  reason?: string;
}

export class AutoPayDto {
  @IsBoolean()
  on: boolean;
}
