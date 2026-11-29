import { Controller, Get, Ip } from '@nestjs/common';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import { Test } from '@nestjs/testing';
import { createAdapter } from 'src/app.setup';
import { clientIp, isCloudflareAddress } from './client-ip';

const VISITOR = '198.51.100.23';
const CLOUDFLARE = '172.70.0.10';
const CLOUDFLARE_V6 = '2a06:98c0:3600::103';

describe('clientIp', () => {
  it('uses X-Real-IP, which Railway sets to whoever connected', () => {
    expect(clientIp({ 'x-real-ip': VISITOR }, '100.64.0.5')).toBe(VISITOR);
  });

  it('uses CF-Connecting-IP when the request came through Cloudflare', () => {
    expect(
      clientIp({ 'x-real-ip': CLOUDFLARE, 'cf-connecting-ip': VISITOR }),
    ).toBe(VISITOR);
    expect(
      clientIp({ 'x-real-ip': CLOUDFLARE_V6, 'cf-connecting-ip': VISITOR }),
    ).toBe(VISITOR);
  });

  it("ignores CF-Connecting-IP when the request didn't come through Cloudflare", () => {
    expect(
      clientIp({ 'x-real-ip': VISITOR, 'cf-connecting-ip': '203.0.113.9' }),
    ).toBe(VISITOR);
  });

  it("keeps Cloudflare's address if Cloudflare didn't say who the visitor is", () => {
    expect(clientIp({ 'x-real-ip': CLOUDFLARE })).toBe(CLOUDFLARE);
    expect(
      clientIp({ 'x-real-ip': CLOUDFLARE, 'cf-connecting-ip': 'nonsense' }),
    ).toBe(CLOUDFLARE);
  });

  it('falls back to the socket when there is no X-Real-IP (local development)', () => {
    expect(clientIp({}, '::1')).toBe('::1');
    expect(clientIp({}, '::ffff:127.0.0.1')).toBe('127.0.0.1');
    expect(clientIp({ 'x-real-ip': 'not an address' }, '::1')).toBe('::1');
  });

  it('never returns a list or junk', () => {
    expect(clientIp({ 'x-real-ip': `${VISITOR}, 192.0.2.10` })).toBe(VISITOR);
    expect(clientIp({}, undefined)).toBeUndefined();
    expect(clientIp({ 'x-real-ip': '::ffff:100.64.0.5' })).toBe('100.64.0.5');
  });
});

describe('isCloudflareAddress', () => {
  it("knows Cloudflare's IPv4 and IPv6 ranges", () => {
    expect(isCloudflareAddress(CLOUDFLARE)).toBe(true);
    expect(isCloudflareAddress('104.21.48.44')).toBe(true);
    expect(isCloudflareAddress(CLOUDFLARE_V6)).toBe(true);
    expect(isCloudflareAddress(VISITOR)).toBe(false);
    expect(isCloudflareAddress('fd12:3456::1')).toBe(false);
    expect(isCloudflareAddress('nonsense')).toBe(false);
  });
});

@Controller()
class EchoController {
  @Get('ip')
  ip(@Ip() ip: string) {
    return { ip };
  }
}

describe('useClientIp (through the real adapter)', () => {
  let app: NestFastifyApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [EchoController],
    }).compile();
    app =
      moduleRef.createNestApplication<NestFastifyApplication>(createAdapter());
    await app.init();
    await app.getHttpAdapter().getInstance().ready();
  });

  afterAll(() => app.close());

  const ipFor = async (headers: Record<string, string>) =>
    (await app.inject({ method: 'GET', url: '/ip', headers })).json().ip;

  it("gives @Ip() the visitor's address", async () => {
    expect(
      await ipFor({ 'x-real-ip': CLOUDFLARE, 'cf-connecting-ip': VISITOR }),
    ).toBe(VISITOR);
    expect(await ipFor({ 'x-real-ip': VISITOR })).toBe(VISITOR);
  });

  it("can't be fooled by a CF-Connecting-IP sent straight to Railway", async () => {
    expect(
      await ipFor({ 'x-real-ip': VISITOR, 'cf-connecting-ip': '203.0.113.9' }),
    ).toBe(VISITOR);
  });

  it('uses the socket without Railway headers', async () => {
    expect(await ipFor({})).toBe('127.0.0.1');
  });
});
