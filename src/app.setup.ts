import {
  FastifyAdapter,
  type NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { ValidationPipe } from '@nestjs/common';
import fastifyCompress from '@fastify/compress';
import fastifyCookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import { keepRawBody } from './common/http/raw-body';
import { useClientIp } from './common/http/client-ip';

/**
 * The HTTP server. Invite links put a ~300-character token in the path;
 * Fastify's default 100-character limit answered those with 404.
 * `request.ip` is the visitor's address (see useClientIp).
 */
export const createAdapter = () => {
  const adapter = new FastifyAdapter({
    logger: false,
    bodyLimit: 10 * 1024 * 1024,
    maxParamLength: 2048,
  });
  useClientIp(adapter.getInstance());
  return adapter;
};

/** Everything main.ts does to the app before listening. Tests use it too. */
export async function configureApp(app: NestFastifyApplication) {
  app.setGlobalPrefix('api');

  const fastify = app.getHttpAdapter().getInstance();
  await app.register(multipart, {
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  });

  keepRawBody(fastify, '/api/webhooks/paystack');

  await fastify.register(fastifyCompress as any);

  await fastify.register(fastifyCookie, {
    secret: process.env.COOKIE_SECRET, // if you need signed cookies
  });

  app.enableCors({
    origin: [
      process.env.CLIENT_URL,
      process.env.CLIENT_DASHBOARD_URL,
      process.env.EMPLOYEE_PORTAL_URL,
      process.env.CAREER_URL,
      process.env.LANDING_PAGE_URL,
      process.env.ADMIN_URL,
    ].filter((url): url is string => typeof url === 'string'),
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    // Lets browsers reuse a preflight check for 2 hours (Chrome's maximum).
    // Without it they forgot after 5 seconds and re-checked almost every call.
    maxAge: 7200,
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
}
