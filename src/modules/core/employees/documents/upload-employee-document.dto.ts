import { IsIn, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export const EMPLOYEE_DOCUMENT_TYPES = [
  'contract',
  'offer_letter',
  'id',
  'certificate',
  'other',
] as const;

export class UploadEmployeeDocumentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  fileName!: string;

  @IsIn(EMPLOYEE_DOCUMENT_TYPES)
  type!: (typeof EMPLOYEE_DOCUMENT_TYPES)[number];

  /** The file as a data URL: data:<type>;base64,<data>. */
  @IsString()
  @IsNotEmpty()
  file!: string;
}
