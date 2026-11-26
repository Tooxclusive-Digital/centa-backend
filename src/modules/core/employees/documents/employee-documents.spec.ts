import { BadRequestException } from '@nestjs/common';
import {
  decodeDataUrl,
  MAX_DOCUMENT_BYTES,
} from './employee-documents.service';

const dataUrl = (type: string, bytes: Buffer) =>
  `data:${type};base64,${bytes.toString('base64')}`;

describe('employee document uploads', () => {
  it('reads a PDF', () => {
    const result = decodeDataUrl(
      dataUrl('application/pdf', Buffer.from('%PDF-1.4')),
    );
    expect(result.extension).toBe('pdf');
    expect(result.body.toString()).toBe('%PDF-1.4');
  });

  it('refuses file types that are not allowed', () => {
    expect(() =>
      decodeDataUrl(dataUrl('text/html', Buffer.from('<b>'))),
    ).toThrow(BadRequestException);
  });

  it('refuses files over 5 MB', () => {
    const big = Buffer.alloc(MAX_DOCUMENT_BYTES + 1, 1);
    expect(() => decodeDataUrl(dataUrl('image/png', big))).toThrow(
      'Files can be up to 5 MB.',
    );
  });

  it('refuses something that is not a data URL', () => {
    expect(() => decodeDataUrl('https://example.com/file.pdf')).toThrow(
      BadRequestException,
    );
  });
});
