import { Injectable, Logger } from '@nestjs/common';

/** A notification sent to one person in CentaHR (the bell and the app). */
export type MirroredNotification = {
  employeeId: string;
  title: string;
  body: string;
  type: string;
  /** A web link to what it's about, when there is one. */
  url?: string | null;
  /** The mobile app screen it opens, e.g. /screens/dashboard/leave/... */
  route?: string | null;
};

type Listener = (notification: MirroredNotification) => Promise<void> | void;

/**
 * Lets other channels (Slack direct messages) receive a copy of each
 * person's notifications without this module knowing about them.
 */
@Injectable()
export class NotificationMirrorService {
  private readonly logger = new Logger(NotificationMirrorService.name);
  private readonly listeners = new Set<Listener>();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Never throws and never waits: a slow channel can't hold anything up. */
  emit(notification: MirroredNotification) {
    for (const listener of this.listeners) {
      Promise.resolve()
        .then(() => listener(notification))
        .catch((error) => this.logger.warn(`Mirror failed: ${error}`));
    }
  }
}
