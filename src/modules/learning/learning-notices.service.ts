import { Injectable, Logger } from '@nestjs/common';

import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';

/**
 * Where a tap opens in the app. App 2.0 has no Learn screens, so it's the
 * notifications list there; from 2.1 the app follows `opens` to the course.
 */
export const LEARNING_SCREEN = '/screens/dashboard/notifications';

export type LearningNotice = {
  title: string;
  body: string;
  courseSlug: string;
};

/** Tells people about their courses, on the bell and on their phone. */
@Injectable()
export class LearningNoticesService {
  private readonly logger = new Logger(LearningNoticesService.name);

  constructor(
    private readonly push: PushNotificationService,
    private readonly pusher: PusherService,
  ) {}

  /** The same notice to everyone given. A failed one never stops the rest. */
  async tell(companyId: string, employeeIds: string[], notice: LearningNotice) {
    if (!employeeIds.length) return;
    const text = `${notice.title}. ${notice.body}`;
    for (let i = 0; i < employeeIds.length; i += 10) {
      await Promise.all(
        employeeIds.slice(i, i + 10).map(async (employeeId) => {
          try {
            await this.pusher.createEmployeeNotification(
              companyId,
              employeeId,
              text,
              'learning',
            );
          } catch (error) {
            this.logger.error(`Learning notice to ${employeeId} failed`, error);
          }
        }),
      );
    }
    try {
      await this.push.createAndSendToCompany(
        companyId,
        {
          title: notice.title,
          body: notice.body,
          type: 'message',
          route: LEARNING_SCREEN,
          data: { opens: 'course', id: notice.courseSlug },
        },
        { employeeIds },
      );
    } catch (error) {
      this.logger.error(`Learning push to ${companyId} failed`, error);
    }
  }
}
