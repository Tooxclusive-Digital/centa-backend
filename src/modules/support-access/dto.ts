import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';

export class RequestSupportAccessDto {
  /** The HR manager or super admin support picked, not a company to guess from. */
  @IsUUID()
  accountUserId: string;

  /** Shown to the company as written, so they approve a specific job. */
  @IsString()
  @MinLength(10)
  @MaxLength(300)
  reason: string;
}

export class RedeemHandoffDto {
  /** The one-time code from a handoff. */
  @IsString()
  @MinLength(20)
  @MaxLength(64)
  code: string;
}
