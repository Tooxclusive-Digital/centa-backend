import { HealthController } from './health.controller';
import { Module } from '@nestjs/common';
import { LoggerModule } from './common/logger';
import { ConditionalModule, ConfigModule, ConfigService } from '@nestjs/config';
import { DrizzleModule } from './drizzle/drizzle.module';
import * as Joi from 'joi';
import { BullModule } from '@nestjs/bullmq';
import { ScheduleModule } from '@nestjs/schedule';
import { jobsEnabled } from './common/jobs/run-jobs';
import { ModulesModule } from './modules/modules.module';
import { CompanySettingsModule } from './company-settings/company-settings.module';
import { HolidaysModule } from './modules/leave/holidays/holidays.module';
import { CacheModule } from './common/cache/cache.module';
import { TeamScopeModule } from './common/team-scope/team-scope.module';
import { ApprovalRoutingModule } from 'src/common/approvals/approval-routing.module';

@Module({
  imports: [
    ModulesModule,
    // Crons, intervals and timeouts: off with RUN_JOBS=false (see run-jobs.ts).
    ConditionalModule.registerWhen(ScheduleModule.forRoot(), (env) =>
      jobsEnabled(env),
    ),
    DrizzleModule,
    LoggerModule,
    CacheModule,
    TeamScopeModule,
    ApprovalRoutingModule,
    ConfigModule.forRoot({
      isGlobal: true,
      // Tests set every value themselves; never pick up a real .env.
      ignoreEnvFile: process.env.NODE_ENV === 'test',
      validationSchema: Joi.object({
        JWT_EXPIRATION: Joi.string().required(),
        JWT_REFRESH_EXPIRATION: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        RESEND_API_KEY: Joi.string().required(),
        // Email content now lives in src/modules/notification/templates,
        // so the SendGrid key and *_TEMPLATE_ID vars are no longer read.
        EMPLOYEE_PORTAL_URL: Joi.string().uri().required(),
        NOTIFY_EMAIL_TO: Joi.string().email().optional(),
        NEWSLETTER_UNSUBSCRIBE_URL: Joi.string().uri().optional(),
        // When set, ALL outbound email is redirected here instead of real
        // recipients. Leave unset in production.
        EMAIL_TEST_REDIRECT: Joi.string().email().optional(),
        DATABASE_URL: Joi.string().required(),
        CLIENT_URL: Joi.string().required(),
        CLIENT_DASHBOARD_URL: Joi.string().required(),
        AWS_ACCESS_KEY_ID: Joi.string().required(),
        AWS_SECRET_ACCESS_KEY: Joi.string().required(),
        AWS_REGION: Joi.string().required(),
        AWS_BUCKET_NAME: Joi.string().required(),
        PAYSTACK_SECRET_KEY: Joi.string().required(),
        // CentaHR's own bills. Without it, companies pay by bank transfer
        // to the BILLING_BANK_* account and we confirm each one by hand.
        PAYSTACK_BILLING_SECRET_KEY: Joi.string().allow('').optional(),
        // The bank that companies' own account numbers are with.
        PAYSTACK_BILLING_BANK: Joi.string().optional(),
        // Who receipts are from.
        BILLING_SELLER_NAME: Joi.string().optional(),
        // Added to plan prices, such as 7.5. Without it, bills have no VAT.
        BILLING_VAT_PERCENT: Joi.number().min(0).max(100).optional(),
        BILLING_SELLER_ADDRESS: Joi.string().allow('').optional(),
        BILLING_SELLER_TAX_ID: Joi.string().allow('').optional(),
        PUSHER_APP_ID: Joi.string().required(),
        PUSHER_KEY: Joi.string().required(),
        PUSHER_SECRET: Joi.string().required(),
        PUSHER_CLUSTER: Joi.string().required(),
        PUSHER_ENCRYPTED: Joi.string().required(),
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST'),
          port: configService.get<number>('REDIS_PORT'),
          password: configService.get('REDIS_PASSWORD'),
          family: 0,
        },
        isGlobal: true,
      }),
    }),
    CompanySettingsModule,
    HolidaysModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
