import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export const APPROVAL_KINDS = [
  'leave',
  'expense',
  'asset',
  'task',
  'timesheet',
  'probation',
] as const;
export type ApprovalKind = (typeof APPROVAL_KINDS)[number];

export class ActOnApprovalDto {
  @IsIn(['approve', 'reject'])
  decision: 'approve' | 'reject';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  reason?: string;
}

class ApprovalRefDto {
  @IsIn(APPROVAL_KINDS)
  kind: ApprovalKind;

  @IsUUID()
  id: string;
}

export class BulkApprovalDto extends ActOnApprovalDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => ApprovalRefDto)
  items: ApprovalRefDto[];
}

export class CreateDelegationDto {
  /** Who stands in: their employee ID, as the employee picker gives it. */
  @IsUUID()
  delegateEmployeeId: string;

  @IsDateString()
  startsOn: string;

  @IsDateString()
  endsOn: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  note?: string;
}

export class ApprovalTimingDto {
  @IsInt()
  @Min(0)
  @Max(60)
  remindAfterDays: number;

  @IsInt()
  @Min(0)
  @Max(60)
  escalateAfterDays: number;
}
