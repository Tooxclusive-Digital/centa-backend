import { IsOptional, IsString, MinLength } from 'class-validator';

/** An invitee's first password. The token is in the link, not the body. */
export class InvitePasswordDto {
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters.' })
  password: string;

  @IsOptional()
  @IsString()
  passwordConfirmation?: string;

  /** The spelling the dashboard form used. */
  @IsOptional()
  @IsString()
  password_confirmation?: string;
}
