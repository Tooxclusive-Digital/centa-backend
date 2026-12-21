import { ArrayMaxSize, IsArray, IsObject, IsOptional } from 'class-validator';
import { MAX_IMPORT_ROWS } from '../employee-import-fields';
import type { ImportChoices } from '../employees-bulk-import-write.service';

/** Rows of an upload, keyed by field, as the dashboard sends them to check or import. */
export class EmployeeImportDto {
  @IsArray()
  @ArrayMaxSize(MAX_IMPORT_ROWS)
  rows: Record<string, unknown>[];

  @IsOptional()
  @IsObject()
  choices?: ImportChoices;
}
