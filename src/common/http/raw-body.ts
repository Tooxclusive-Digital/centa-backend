import { Readable } from 'stream';
import type { FastifyInstance } from 'fastify';

const LIMIT = 1024 * 1024;

/** A request whose exact bytes were kept, as well as parsed. */
export type RequestWithRawBody = { rawBody?: Buffer };

/**
 * Keeps the exact bytes of requests to one address, beside the parsed body.
 * Webhooks are signed over those bytes, and parsing loses them. Only there:
 * keeping every upload twice would waste memory.
 */
export function keepRawBody(fastify: FastifyInstance, path: string) {
  fastify.addHook('preParsing', async (request, _reply, payload) => {
    if (!request.url.startsWith(path)) return payload;
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of payload) {
      const bytes = Buffer.from(chunk as Buffer);
      size += bytes.length;
      if (size > LIMIT) {
        throw Object.assign(new Error('Too large'), { statusCode: 413 });
      }
      chunks.push(bytes);
    }
    const rawBody = Buffer.concat(chunks);
    (request as RequestWithRawBody).rawBody = rawBody;
    return Object.assign(Readable.from(rawBody.length ? [rawBody] : []), {
      receivedEncodedLength: rawBody.length,
    });
  });
}
