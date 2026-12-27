/** Update group/team details */

import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { GroupType, CreateGroupMemberDto } from './create-group.dto';

export class UpdateGroupDto {
  @IsOptional()
  @IsString()
  @Length(1, 100)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(1, 120)
  slug?: string;

  @IsOptional()
  @IsEnum(GroupType)
  type?: GroupType;

  @IsOptional()
  @IsUUID()
  parentGroupId?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  timezone?: string;

  @IsOptional()
  @IsInt()
  headcountCap?: number;

  /** Added to the team, or updated if they're already in it. */
  @IsOptional()
  members?: CreateGroupMemberDto[];

  /** `members` is the whole team, so anyone else in it is taken out. */
  @IsOptional()
  @IsBoolean()
  replaceMembers?: boolean;
}
