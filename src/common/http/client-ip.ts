import type { IncomingHttpHeaders } from 'node:http';
import { BlockList, isIP } from 'node:net';
import type { FastifyInstance } from 'fastify';

/**
 * Cloudflare's edge addresses, from https://www.cloudflare.com/ips/ on
 * 2026-11-29. They rarely change. If Cloudflare adds a range, requests from
 * it are recorded with Cloudflare's address until it's added here.
 */
const CLOUDFLARE_RANGES = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
];

const family = (address: string) => (isIP(address) === 6 ? 'ipv6' : 'ipv4');

const cloudflare = new BlockList();
for (const range of CLOUDFLARE_RANGES) {
  const [address, prefix] = range.split('/');
  cloudflare.addSubnet(address, Number(prefix), family(address));
}

export const isCloudflareAddress = (address: string) =>
  isIP(address) !== 0 && cloudflare.check(address, family(address));

/**
 * One address from a header or socket: the first if it's a list, with the
 * `::ffff:` prefix taken off IPv4 addresses. Anything that isn't an IP
 * address gives undefined, so junk never reaches the 45-character column.
 */
function toAddress(value: string | string[] | undefined) {
  const raw = (Array.isArray(value) ? value[0] : value)?.split(',')[0]?.trim();
  if (!raw) return undefined;
  const unmapped = raw.toLowerCase().startsWith('::ffff:') ? raw.slice(7) : raw;
  if (isIP(unmapped) === 4) return unmapped;
  return isIP(raw) ? raw : undefined;
}

/**
 * The address of the person making the request.
 *
 * - Railway's edge sets X-Real-IP to whoever connected to it, replacing any
 *   copy the caller sent. The dashboard passes the header on when it
 *   forwards calls over Railway's private network.
 * - When that address is Cloudflare's (api.centahr.com and app.centahr.com
 *   go through Cloudflare), Cloudflare's CF-Connecting-IP holds the visitor.
 *   It's read only then, because anyone can send that header.
 * - Without X-Real-IP, as in local development, the socket's address.
 */
export function clientIp(
  headers: IncomingHttpHeaders,
  socketAddress?: string,
): string | undefined {
  const edge = toAddress(headers['x-real-ip']);
  if (!edge) return toAddress(socketAddress);
  if (isCloudflareAddress(edge)) {
    return toAddress(headers['cf-connecting-ip']) ?? edge;
  }
  return edge;
}

/**
 * Makes `request.ip`, and so Nest's `@Ip()`, the visitor's address. Without
 * it, Fastify gives the socket's address: Railway's proxy (100.64.x.x) or
 * the dashboard's server (fd12:…). Audit logs record this address.
 *
 * Fastify has no setting for this. Its `trustProxy` reads X-Forwarded-For,
 * whose order Railway doesn't promise. So each request gets its own `ip`,
 * which hides Fastify's.
 */
export function useClientIp(fastify: FastifyInstance) {
  fastify.addHook('onRequest', (request, _reply, done) => {
    Object.defineProperty(request, 'ip', {
      value: clientIp(request.headers, request.socket?.remoteAddress),
      configurable: true,
      enumerable: true,
    });
    done();
  });
}
