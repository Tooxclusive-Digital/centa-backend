import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, inArray, isNull, notInArray, or } from 'drizzle-orm';

import {
  TeamScopeService,
  type ScopeArea,
} from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companyRoles, employees, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';

import { notification } from '../schema/notification.schema';
import { PusherService } from './pusher.service';

type Audience = {
  /** Every one of these permissions. */
  keys: string[];
  /** And seeing everyone in this area, not just the people under them. */
  area?: ScopeArea;
};

const HR: Audience = { keys: ['announcements.manage', 'company.manage'] };

/**
 * Who a notice to the company is for, by its type: whoever can open the
 * page it leads to and see everybody's there. A line manager is told about
 * their own team one by one instead (`requestMade`).
 */
const COMPANY_NOTICES: Record<string, Audience> = {
  leave: { keys: ['leave.request.read_all'], area: 'leave' },
  expense: { keys: ['expenses.read'], area: 'expenses' },
  asset: { keys: ['assets.request.read'], area: 'assets' },
  loan: { keys: ['salary_advance.read_all'] },
  tax: { keys: ['tax.download'] },
  chat_report: HR,
};

/** The bell in the dashboard's top bar: your own notices, and your job's. */
@Injectable()
export class BellService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly pusher: PusherService,
    private readonly scope: TeamScopeService,
  ) {}

  /** The latest five unread. */
  unreadFor(user: User) {
    return this.db
      .select()
      .from(notification)
      .where(and(this.shownTo(user), eq(notification.read, 'false')))
      .orderBy(desc(notification.created_at))
      .limit(5);
  }

  /** Clears a notice this person can see. The company's clear for everyone. */
  markAsRead(user: User, notificationId: string) {
    return this.db
      .update(notification)
      .set({ read: 'true' })
      .where(and(this.shownTo(user), eq(notification.id, notificationId)))
      .returning({ id: notification.id });
  }

  /**
   * Tells the people who handle a kind of request that one has been made,
   * and the line manager, who only sees their own team's.
   */
  async requestMade(request: {
    companyId: string;
    employeeId: string;
    message: string;
    type: 'expense' | 'asset';
  }) {
    const { companyId, employeeId, message, type } = request;
    await this.pusher.createNotification(companyId, message, type);

    const managerUserId = await this.scope.lineManagerUserId(
      companyId,
      employeeId,
    );
    if (!managerUserId) return;
    const [manager] = await this.db
      .select({ employeeId: employees.id, role: companyRoles.name })
      .from(users)
      .innerJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .innerJoin(
        employees,
        and(
          eq(employees.userId, users.id),
          eq(employees.companyId, users.companyId),
        ),
      )
      .where(and(eq(users.id, managerUserId), eq(users.companyId, companyId)))
      .limit(1);
    // HR and the like already have the company's notice.
    const area = COMPANY_NOTICES[type].area!;
    if (!manager || this.scope.seesEveryone(manager, area)) return;
    await this.pusher.createEmployeeNotification(
      companyId,
      manager.employeeId,
      message,
      'approval',
    );
  }

  private shownTo(user: User) {
    const sees = ({ keys, area }: Audience) =>
      keys.every((key) => user.permissions.includes(key)) &&
      (!area || this.scope.seesEveryone(user, area));
    const known = Object.keys(COMPANY_NOTICES);
    const handles = known.filter((type) => sees(COMPANY_NOTICES[type]));

    const own = inArray(
      notification.employee_id,
      this.db
        .select({ id: employees.id })
        .from(employees)
        .where(
          and(
            eq(employees.userId, user.id),
            eq(employees.companyId, user.companyId),
          ),
        ),
    );
    const theCompanys = [
      ...(handles.length ? [inArray(notification.type, handles)] : []),
      // A kind nobody has placed yet stays with HR.
      ...(sees(HR) ? [notInArray(notification.type, known)] : []),
    ].map((kind) => and(isNull(notification.employee_id), kind));

    return and(
      eq(notification.company_id, user.companyId),
      or(own, ...theCompanys),
    );
  }
}
