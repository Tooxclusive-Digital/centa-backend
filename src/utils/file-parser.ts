/* eslint-disable @typescript-eslint/no-require-imports */
import { BadRequestException } from '@nestjs/common';
import { createReadStream } from 'fs';
import { extname } from 'path';
const csvParser = require('csv-parser');
import * as XLSX from 'xlsx';

/**
 * A header as people meant it. Excel's "CSV UTF-8" puts a byte-order mark
 * before the first header, and headers often pick up stray spaces; either
 * would hide that column from the importer.
 */
export const cleanHeader = (header: string) =>
  header.replace(/^\uFEFF/, '').trim();

/**
 * Parses a CSV or XLSX file into a JSON array.
 * Throws on unsupported extensions or if maxRows exceeded.
 */
export async function parseFile(
  filePath: string,
  originalName: string,
  maxRows: number,
): Promise<any[]> {
  const ext = extname(originalName).toLowerCase();
  let rows: any[] = [];
  if (ext === '.csv') {
    await new Promise<void>((resolve, reject) => {
      createReadStream(filePath)
        .pipe(csvParser({ mapHeaders: ({ header }) => cleanHeader(header) }))
        .on('data', (row) => rows.push(row))
        .on('end', () => resolve())
        .on('error', (err) => reject(err));
    });
  } else if (ext === '.xlsx' || ext === '.xls') {
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    rows = XLSX.utils
      .sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
      .map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([key, value]) => [cleanHeader(key), value]),
        ),
      );
  } else {
    throw new Error('Unsupported file type');
  }
  if (rows.length > maxRows) {
    throw new BadRequestException(
      `This file has ${rows.length} rows. Upload at most ${maxRows} at a time.`,
    );
  }
  return rows;
}
