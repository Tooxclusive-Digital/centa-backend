import { mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { parseFile } from './file-parser';

describe('reading an uploaded CSV', () => {
  it('ignores the byte-order mark Excel adds, and spaces around headers', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'csv-'));
    const path = join(dir, 'upload.csv');
    writeFileSync(path, '﻿Name , Code\nHead Office,CC-100\n', 'utf8');
    const rows = await parseFile(path, 'upload.csv', 10);
    expect(rows).toEqual([{ Name: 'Head Office', Code: 'CC-100' }]);
  });
});
