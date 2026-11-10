import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsUUID,
  IsOptional,
} from 'class-validator';

export class InviteUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  /** The role, by ID or by name (`hr_manager`). One of the two is needed. */
  @IsOptional()
  @IsUUID()
  companyRoleId?: string;

  @IsOptional()
  @IsString()
  role?: string;
}
