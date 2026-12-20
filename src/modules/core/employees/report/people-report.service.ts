import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, isNotNull } from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  termination_reasons,
  termination_sessions,
  termination_types,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';

import {
  companyLocations,
  departments,
  employees,
  jobRoles,
} from '../../schema';
import { isLeaver } from '../employment-status';
import {
  addDays,
  filterPeople,
  headcountReport,
  leaveKindOf,
  movementsReport,
  tenureReport,
  toDay,
  turnoverReport,
  type Filters,
  type PersonRow,
} from './people-report.calc';

export type PeopleQuery = Filters & {
  months?: number;
  from?: string;
  to?: string;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Today in UTC, as the reports count days. */
export const utcDay = () => new Date().toISOString().slice(0, 10);

/**
 * Headcount, joiners and leavers, turnover and length of service, worked
 * out from each person's start and end dates (see people-report.calc.ts).
 */
@Injectable()
export class PeopleReportService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
  ) {}

  /** Everyone the company has employed, with how and why leavers left. */
  async people(companyId: string): Promise<PersonRow[]> {
    return this.cache.getOrSetVersioned(
      companyId,
      ['people-report', 'people-v1'],
      async () => {
        const [rows, sessions] = await Promise.all([
          this.db
            .select({
              id: employees.id,
              firstName: employees.firstName,
              lastName: employees.lastName,
              departmentId: employees.departmentId,
              department: departments.name,
              locationId: employees.locationId,
              location: companyLocations.name,
              jobRole: jobRoles.title,
              status: employees.employmentStatus,
              start: employees.employmentStartDate,
              end: employees.employmentEndDate,
              updatedAt: employees.updatedAt,
            })
            .from(employees)
            .leftJoin(departments, eq(departments.id, employees.departmentId))
            .leftJoin(
              companyLocations,
              eq(companyLocations.id, employees.locationId),
            )
            .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
            .where(eq(employees.companyId, companyId))
            .execute(),
          // Offboarding that has taken effect: the type and reason recorded.
          this.db
            .select({
              employeeId: termination_sessions.employeeId,
              date: termination_sessions.terminationDate,
              type: termination_types.name,
              reason: termination_reasons.name,
            })
            .from(termination_sessions)
            .leftJoin(
              termination_types,
              eq(termination_types.id, termination_sessions.terminationType),
            )
            .leftJoin(
              termination_reasons,
              eq(
                termination_reasons.id,
                termination_sessions.terminationReason,
              ),
            )
            .where(
              and(
                eq(termination_sessions.companyId, companyId),
                isNotNull(termination_sessions.appliedAt),
              ),
            )
            .orderBy(desc(termination_sessions.appliedAt))
            .execute(),
        ]);

        // Newest first, so the first one seen per person is their latest.
        const latest = new Map<string, (typeof sessions)[number]>();
        for (const s of sessions)
          if (!latest.has(s.employeeId)) latest.set(s.employeeId, s);

        return rows.map((r): PersonRow => {
          const leaver = isLeaver(r.status);
          const session = latest.get(r.id);
          // A leaver with no end date on file left when offboarding says,
          // or, failing that, when their record last changed.
          const end =
            toDay(r.end) ??
            (leaver ? (toDay(session?.date) ?? toDay(r.updatedAt)) : null);
          return {
            id: r.id,
            name: `${r.firstName} ${r.lastName}`.trim(),
            departmentId: r.departmentId,
            department: r.department,
            locationId: r.locationId,
            location: r.location,
            jobRole: r.jobRole,
            status: r.status,
            start: toDay(r.start),
            end,
            leaveKind: end
              ? leaveKindOf(r.status, session?.type ?? null)
              : null,
            reason: end ? (session?.reason ?? null) : null,
          };
        });
      },
      { ttlSeconds: 600 },
    );
  }

  private async filtered(companyId: string, q: PeopleQuery) {
    return filterPeople(await this.people(companyId), q);
  }

  async headcount(companyId: string, q: PeopleQuery) {
    return headcountReport(
      await this.filtered(companyId, q),
      utcDay(),
      months(q.months),
    );
  }

  async movements(companyId: string, q: PeopleQuery) {
    const today = utcDay();
    const to = q.to ?? today;
    const from = q.from ?? addDays(to, -364);
    for (const day of [from, to]) {
      if (!DAY.test(day) || toDay(day) !== day)
        throw new BadRequestException('Dates must be YYYY-MM-DD.');
    }
    if (from > to)
      throw new BadRequestException(
        'The start date must be on or before the end date.',
      );
    if (from < addDays(to, -366 * 5))
      throw new BadRequestException('Choose a range of five years or less.');
    return movementsReport(await this.filtered(companyId, q), from, to);
  }

  async turnover(companyId: string, q: PeopleQuery) {
    return turnoverReport(
      await this.filtered(companyId, q),
      utcDay(),
      months(q.months),
    );
  }

  async tenure(companyId: string, q: PeopleQuery) {
    return tenureReport(await this.filtered(companyId, q), utcDay());
  }
}

/** 3 to 36 months; 12 unless asked. */
function months(value: number | undefined) {
  if (value === undefined || Number.isNaN(value)) return 12;
  return Math.min(36, Math.max(3, Math.round(value)));
}
