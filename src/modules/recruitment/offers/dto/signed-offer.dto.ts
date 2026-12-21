import { Type } from 'class-transformer';
import {
  IsDefined,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

class SignedFileDto {
  @IsOptional()
  @IsString()
  name?: string;

  // Empty on computers with no PDF app, so the contents are checked instead.
  @IsOptional()
  @IsString()
  type?: string;

  /** The file as a data URL. */
  @IsString()
  @IsNotEmpty()
  base64: string;
}

export class SignOfferDto {
  /** The token in the link emailed to the candidate. It says which offer. */
  @IsString()
  @IsNotEmpty()
  token: string;

  @IsDefined()
  @ValidateNested()
  @Type(() => SignedFileDto)
  signedFile: SignedFileDto;
}
