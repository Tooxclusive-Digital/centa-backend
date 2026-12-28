import { CandidateEmailService } from './services/candidate-email.service';
import { NotificationMirrorService } from './services/notification-mirror.service';
import { Module } from '@nestjs/common';
import { NotificationController } from './notifications.controller';
import { BullModule } from '@nestjs/bullmq';
import { PasswordResetEmailService } from './services/password-reset.service';
import { InvitationService } from './services/invitation.service';
import { EmailVerificationService } from './services/email-verification.service';
import { EmployeeInvitationService } from './services/employee-invitation.service';
import { PusherService } from './services/pusher.service';
import { BellService } from './services/bell.service';
import { PayrollApprovalEmailService } from './services/payroll-approval.service';
import { BillingEmailService } from './services/billing-email.service';
import { SubscriptionRenewalEmailService } from './services/subscription-renewal-email.service';
import { OneOnOneEmailService } from './services/one-on-one-email.service';
import { GoalNotificationService } from './services/goal-notification.service';
import { PushNotificationService } from './services/push-notification.service';
import { ContactEmailService } from './services/contact-email.service';
import { SignupAlertEmailService } from './services/signup-alert-email.service';
import { NewsletterEmailService } from './services/newsletter-email.service';
import { AnnouncementNotificationService } from './services/announcement-notification.service';
import { EmailQueueProcessor } from './services/email-queue.processor';
import { LeaveNotificationService } from './services/leave-notification.service';
import { AssetNotificationService } from './services/asset-notification.service';
import { NotificationDeliveryService } from './notification-delivery.service';
import { NotificationEngineService } from './notification-engine.service';
import { NotificationPlannerCron } from './cron/notification-planner.cron';
import { ResendProvider } from './resend.provider';
import { OfferEmailService } from './services/offer-email.service';
import { SupportAccessEmailService } from './services/support-access-email.service';
import { BirthdaysService } from 'src/modules/core/employees/birthdays/birthdays.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'emailQueue',
    }),
  ],
  controllers: [NotificationController],
  providers: [
    SupportAccessEmailService,
    // Transport stays internal — consumers send through the named services.
    ResendProvider,
    EmailQueueProcessor,
    NotificationPlannerCron,
    PasswordResetEmailService,
    InvitationService,
    EmailVerificationService,
    EmployeeInvitationService,
    PusherService,
    BellService,
    PayrollApprovalEmailService,
    SubscriptionRenewalEmailService,
    BillingEmailService,
    OneOnOneEmailService,
    GoalNotificationService,
    PushNotificationService,
    NotificationMirrorService,
    ContactEmailService,
    SignupAlertEmailService,
    NewsletterEmailService,
    AnnouncementNotificationService,
    LeaveNotificationService,
    AssetNotificationService,
    OfferEmailService,
    CandidateEmailService,
    BirthdaysService,
    NotificationDeliveryService,
    NotificationEngineService,
  ],
  exports: [
    ContactEmailService,
    NewsletterEmailService,
    SignupAlertEmailService,
    SupportAccessEmailService,
    PasswordResetEmailService,
    InvitationService,
    EmailVerificationService,
    EmployeeInvitationService,
    PusherService,
    BellService,
    PayrollApprovalEmailService,
    SubscriptionRenewalEmailService,
    BillingEmailService,
    OneOnOneEmailService,
    GoalNotificationService,
    PushNotificationService,
    NotificationMirrorService,
    LeaveNotificationService,
    AssetNotificationService,
    OfferEmailService,
    CandidateEmailService,
    BirthdaysService,
  ],
})
export class NotificationModule {}
