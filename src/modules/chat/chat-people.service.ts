import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import {
  and,
  asc,
  eq,
  ilike,
  inArray,
  isNull,
  ne,
  notExists,
  notInArray,
  or,
  sql,
} from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { departments, employees, jobRoles, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import type { User } from 'src/common/types/user.type';
import {
  isLeaver,
  LEAVER_EMPLOYMENT_STATUSES,
} from 'src/modules/core/employees/employment-status';

import { chatBlocks } from './schema/chat.schema';

/** Someone as chat shows them. */
export type ChatProfile = {
  userId: string;
  name: string;
  firstName: string;
  avatarUrl: string | null;
  jobRole: string | null;
  department: string | null;
  /** Their staff record, for push to their phone; none for admin-only users. */
  employeeId: string | null;
  /** Still works here. Leavers keep their name in old chats. */
  active: boolean;
};

const fullName = sql<string>`coalesce(
  nullif(trim(concat_ws(' ', ${employees.firstName}, ${employees.lastName})), ''),
  nullif(trim(concat_ws(' ', ${users.firstName}, ${users.lastName})), ''),
  ${users.email}
)`;

const firstName = sql<string>`coalesce(
  nullif(trim(${employees.firstName}), ''),
  nullif(trim(${users.firstName}), ''),
  split_part(${users.email}, '@', 1)
)`;

/** Staff who've left can't be messaged; users with no staff record can. */
const canBeMessaged = or(
  isNull(employees.id),
  notInArray(employees.employmentStatus, [...LEAVER_EMPLOYMENT_STATUSES]),
);

/**
 * Who can chat and with whom: everyone in the same company who still works
 * there. Never during a support session, so CentaHR staff acting for a user
 * can't read their chats.
 */
@Injectable()
export class ChatPeopleService {
  constructor(@Inject(DRIZZLE) private readonly db: db) {}

  async assertCanChat(user: User) {
    if (user.impersonatedBy) {
      throw new ForbiddenException(
        'Chats are private, so they aren’t available in a support session.',
      );
    }
    const [staff] = await this.db
      .select({ status: employees.employmentStatus })
      .from(employees)
      .where(
        and(
          eq(employees.userId, user.id),
          eq(employees.companyId, user.companyId),
        ),
      )
      .limit(1);
    if (staff && isLeaver(staff.status)) {
      throw new ForbiddenException('Chat is only for people who work here.');
    }
  }

  private select() {
    return this.db
      .select({
        userId: users.id,
        name: fullName,
        firstName,
        avatarUrl: users.avatar,
        jobRole: jobRoles.title,
        department: departments.name,
        employeeId: employees.id,
        status: employees.employmentStatus,
      })
      .from(users)
      .leftJoin(
        employees,
        and(
          eq(employees.userId, users.id),
          eq(employees.companyId, users.companyId),
        ),
      )
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId));
  }

  private toProfile(row: {
    userId: string;
    name: string;
    firstName: string;
    avatarUrl: string | null;
    jobRole: string | null;
    department: string | null;
    employeeId: string | null;
    status: string | null;
  }): ChatProfile {
    return {
      userId: row.userId,
      name: row.name,
      firstName: row.firstName,
      avatarUrl: row.avatarUrl,
      jobRole: row.jobRole,
      department: row.department,
      employeeId: row.employeeId,
      active: !isLeaver(row.status),
    };
  }

  /** People you can start a chat with, by name. Not those you've blocked. */
  async people(user: User, search?: string): Promise<ChatProfile[]> {
    const term = search?.trim();
    // Typed % and _ match themselves, not anything.
    const like = term ? `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : '';
    const rows = await this.select()
      .where(
        and(
          eq(users.companyId, user.companyId),
          ne(users.id, user.id),
          canBeMessaged,
          notExists(
            this.db
              .select({ one: sql`1` })
              .from(chatBlocks)
              .where(
                and(
                  eq(chatBlocks.blockerId, user.id),
                  eq(chatBlocks.blockedId, users.id),
                ),
              ),
          ),
          term
            ? or(ilike(fullName, like), ilike(users.email, like))
            : undefined,
        ),
      )
      .orderBy(asc(fullName))
      .limit(500);
    return unique(rows.map((r) => this.toProfile(r)));
  }

  /** Of these users, the ones in this company you can message. */
  async messageable(companyId: string, userIds: string[]) {
    if (!userIds.length) return new Set<string>();
    const rows = await this.db
      .select({ userId: users.id })
      .from(users)
      .leftJoin(
        employees,
        and(
          eq(employees.userId, users.id),
          eq(employees.companyId, users.companyId),
        ),
      )
      .where(
        and(
          eq(users.companyId, companyId),
          inArray(users.id, userIds),
          canBeMessaged,
        ),
      );
    return new Set(rows.map((r) => r.userId));
  }

  /** Name, avatar and role for these users, leavers included. */
  async profiles(companyId: string, userIds: string[]) {
    const ids = [...new Set(userIds)];
    const map = new Map<string, ChatProfile>();
    if (!ids.length) return map;
    const rows = await this.select().where(
      and(eq(users.companyId, companyId), inArray(users.id, ids)),
    );
    for (const row of rows) {
      if (!map.has(row.userId)) map.set(row.userId, this.toProfile(row));
    }
    return map;
  }
}

/** One row per person, should someone have two staff records. */
function unique(people: ChatProfile[]) {
  const seen = new Set<string>();
  return people.filter((p) => !seen.has(p.userId) && seen.add(p.userId));
}

/** For someone whose account is gone. */
export const FORMER_COLLEAGUE: Omit<ChatProfile, 'userId'> = {
  name: 'Former colleague',
  firstName: 'Former colleague',
  avatarUrl: null,
  jobRole: null,
  department: null,
  employeeId: null,
  active: false,
};
