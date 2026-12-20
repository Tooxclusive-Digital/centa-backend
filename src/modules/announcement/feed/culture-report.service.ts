import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { and, eq, gte, lt } from 'drizzle-orm';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { departments, employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { CURRENT_EMPLOYMENT_STATUSES } from 'src/modules/core/employees/employment-status';
import {
  addDays,
  monthsIn,
  toDay,
} from 'src/modules/core/employees/report/people-report.calc';

import { announcements, companyValues } from '../schema/announcements.schema';

const NO_DEPARTMENT = 'No department';
const NO_VALUE = 'No value named';

type Person = {
  employeeId: string | null;
  name: string;
  departmentId: string | null;
};

/**
 * Shoutouts over a period: which company values people are thanked for,
 * which teams give and receive them, and how many people take part.
 * Givers are matched to their employee record through their sign-in, so an
 * admin with no employee record counts under "No department".
 */
@Injectable()
export class CultureReportService {
  constructor(@Inject(DRIZZLE) private readonly db: db) {}

  async shoutouts(companyId: string, q: { from?: string; to?: string }) {
    const today = new Date().toISOString().slice(0, 10);
    const to = q.to ?? today;
    const from = q.from ?? addDays(to, -364);
    for (const day of [from, to]) {
      if (toDay(day) !== day)
        throw new BadRequestException('Dates must be YYYY-MM-DD.');
    }
    if (from > to)
      throw new BadRequestException(
        'The start date must be on or before the end date.',
      );
    if (from < addDays(to, -366 * 5))
      throw new BadRequestException('Choose a range of five years or less.');

    const [posts, staff, depts] = await Promise.all([
      this.db
        .select({
          id: announcements.id,
          givenBy: announcements.createdBy,
          recipientId: announcements.subjectEmployeeId,
          valueId: announcements.valueId,
          value: companyValues.name,
          publishedAt: announcements.publishedAt,
        })
        .from(announcements)
        .leftJoin(companyValues, eq(companyValues.id, announcements.valueId))
        .where(
          and(
            eq(announcements.companyId, companyId),
            eq(announcements.kind, 'shoutout'),
            gte(announcements.publishedAt, new Date(`${from}T00:00:00Z`)),
            lt(
              announcements.publishedAt,
              new Date(`${addDays(to, 1)}T00:00:00Z`),
            ),
          ),
        )
        .execute(),
      // Everyone, leavers too: a shoutout from before someone left still counts.
      this.db
        .select({
          id: employees.id,
          userId: employees.userId,
          firstName: employees.firstName,
          lastName: employees.lastName,
          departmentId: employees.departmentId,
          status: employees.employmentStatus,
        })
        .from(employees)
        .where(eq(employees.companyId, companyId))
        .execute(),
      this.db
        .select({ id: departments.id, name: departments.name })
        .from(departments)
        .where(eq(departments.companyId, companyId))
        .execute(),
    ]);

    const deptName = new Map(depts.map((d) => [d.id, d.name]));
    const byEmployee = new Map(staff.map((e) => [e.id, e]));
    const byUser = new Map(
      staff.filter((e) => e.userId).map((e) => [e.userId!, e]),
    );
    const person = (e: (typeof staff)[number] | undefined): Person =>
      e
        ? {
            employeeId: e.id,
            name: `${e.firstName} ${e.lastName}`.trim(),
            departmentId: e.departmentId,
          }
        : {
            employeeId: null,
            name: 'Someone without an employee record',
            departmentId: null,
          };

    const current = staff.filter((e) =>
      (CURRENT_EMPLOYMENT_STATUSES as readonly string[]).includes(e.status),
    );
    const givers = new Set(posts.map((p) => p.givenBy));
    const recipients = new Set(posts.map((p) => p.recipientId).filter(Boolean));

    // Values, in order of use.
    const values = new Map<
      string,
      { id: string | null; name: string; count: number }
    >();
    for (const p of posts) {
      const k = p.valueId ?? '';
      const hit = values.get(k) ?? {
        id: p.valueId,
        name: p.value ?? NO_VALUE,
        count: 0,
      };
      hit.count += 1;
      values.set(k, hit);
    }

    // Teams: what each department gave and received, against its size today.
    const teams = new Map<
      string,
      {
        id: string | null;
        name: string;
        people: number;
        given: number;
        received: number;
      }
    >();
    const team = (departmentId: string | null) => {
      const k = departmentId ?? '';
      let hit = teams.get(k);
      if (!hit) {
        hit = {
          id: departmentId,
          name: departmentId
            ? (deptName.get(departmentId) ?? NO_DEPARTMENT)
            : NO_DEPARTMENT,
          people: 0,
          given: 0,
          received: 0,
        };
        teams.set(k, hit);
      }
      return hit;
    };
    for (const e of current) team(e.departmentId).people += 1;
    for (const p of posts) {
      team(person(byUser.get(p.givenBy)).departmentId).given += 1;
      if (p.recipientId)
        team(person(byEmployee.get(p.recipientId)).departmentId).received += 1;
    }

    const top = (pick: (p: (typeof posts)[number]) => Person | null) => {
      const counts = new Map<string, Person & { count: number }>();
      for (const p of posts) {
        const who = pick(p);
        if (!who?.employeeId) continue;
        const hit = counts.get(who.employeeId) ?? { ...who, count: 0 };
        hit.count += 1;
        counts.set(who.employeeId, hit);
      }
      return [...counts.values()]
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
        .slice(0, 10)
        .map((p) => ({
          employeeId: p.employeeId!,
          name: p.name,
          department: p.departmentId
            ? (deptName.get(p.departmentId) ?? null)
            : null,
          count: p.count,
        }));
    };

    const share = (n: number) =>
      current.length ? Math.round((n / current.length) * 1000) / 10 : 0;
    const currentIds = new Set(current.map((e) => e.id));
    const currentUsers = new Set(current.map((e) => e.userId).filter(Boolean));

    return {
      from,
      to,
      total: posts.length,
      givers: givers.size,
      recipients: recipients.size,
      headcount: current.length,
      /** Of today's staff, the share who gave or got at least one. */
      gaveShare: share([...givers].filter((u) => currentUsers.has(u)).length),
      receivedShare: share(
        [...recipients].filter((id) => currentIds.has(id!)).length,
      ),
      byValue: [...values.values()].sort(
        (a, b) => b.count - a.count || a.name.localeCompare(b.name),
      ),
      byDepartment: [...teams.values()]
        .filter((t) => t.people > 0 || t.given > 0 || t.received > 0)
        .sort(
          (a, b) =>
            b.received - a.received ||
            b.given - a.given ||
            a.name.localeCompare(b.name),
        ),
      byMonth: monthsIn(from, to).map((month) => ({
        month: month.key,
        count: posts.filter((p) => {
          const day = toDay(p.publishedAt);
          return day !== null && day >= month.from && day <= month.to;
        }).length,
      })),
      topRecipients: top((p) =>
        p.recipientId ? person(byEmployee.get(p.recipientId)) : null,
      ),
      topGivers: top((p) => person(byUser.get(p.givenBy))),
    };
  }
}
