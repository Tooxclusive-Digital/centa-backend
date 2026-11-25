// main.ts
import { NestFactory } from '@nestjs/core';
import { NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { Logger } from 'nestjs-pino';
import { configureApp, createAdapter } from './app.setup';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    createAdapter(),
    {
      bufferLogs: true,
      bodyParser: false,
    },
  );

  // must be before other bootstrapping logs
  app.useLogger(app.get(Logger));

  await configureApp(app);

  const port = process.env.PORT! || 8000;
  // '::' takes IPv4 and IPv6. Railway's private network can be IPv6-only,
  // so the dashboard's server couldn't reach us on 0.0.0.0.
  await app.listen(port, '::');
  app.get(Logger).log(`🚀 Listening on port ${port}`);
}

bootstrap();
