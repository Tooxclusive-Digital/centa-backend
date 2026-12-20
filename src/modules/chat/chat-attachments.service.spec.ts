import { BadRequestException } from '@nestjs/common';

import { decodeAttachment } from './chat-attachments.service';
import { describeFiles } from './chat.service';

const dataUrl = (type: string, bytes: Buffer) =>
  `data:${type};base64,${bytes.toString('base64')}`;

describe('decodeAttachment', () => {
  it('takes a photo whose bytes match its type', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2]);
    expect(decodeAttachment(dataUrl('image/jpg', jpeg))).toMatchObject({
      contentType: 'image/jpeg',
      extension: 'jpg',
    });
  });

  it('refuses types it doesn’t keep, and files that aren’t what they say', () => {
    const page = Buffer.from('<html></html>');
    expect(() => decodeAttachment(dataUrl('text/html', page))).toThrow(
      BadRequestException,
    );
    expect(() => decodeAttachment(dataUrl('application/pdf', page))).toThrow(
      'That file isn’t what its type says.',
    );
    expect(() => decodeAttachment('not a data url')).toThrow(
      'The file could not be read.',
    );
  });

  it('refuses files over 7 MB', () => {
    const big = Buffer.alloc(7 * 1024 * 1024 + 1);
    expect(() => decodeAttachment(dataUrl('text/plain', big))).toThrow(
      'Files can be up to 7 MB.',
    );
  });
});

describe('describeFiles', () => {
  const photo = { kind: 'image', fileName: 'a.jpg' };
  const pdf = { kind: 'file', fileName: 'Rota.pdf' };
  it('says what was sent when there is no text', () => {
    expect(describeFiles([photo])).toBe('Sent a photo');
    expect(describeFiles([photo, photo])).toBe('Sent 2 photos');
    expect(describeFiles([pdf])).toBe('Sent Rota.pdf');
    expect(describeFiles([photo, pdf])).toBe('Sent 2 files');
  });
});
