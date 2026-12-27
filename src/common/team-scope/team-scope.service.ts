import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import type { User } from 'src/common/types/user.type';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import {
  CURRENT_EMPLOYMENT_STATUSES,
  LEAVER_EMPLOYMENT_STATUSES,
} from 'src/modules/core/employees/employment-status';

export type ScopeArea =
  | 'performance'
  | 'leave'
  | 'attendance'
  | 'expenses'
  | 'assets';

/**
 * Who sees everyone in an area. Everybody else sees themselves and the
 * people under them in the reporting line, whatever their role.
 */
const COMPANY_WIDE: Record<ScopeArea, readonly string[]> = {
  performance: ['super_admin', 'admin', 'hr_manager'],
  leave: ['super_admin', 'admin', 'hr_manager'],
  attendance: ['super_admin', 'admin', 'hr_manager'],
  assets: ['super_admin', 'admin', 'hr_manager'],
  // Finance and payroll pay expenses out, so they need them all.
  expenses: [
    'super_admin',
    'admin',
    'hr_manager',
    'finance_officer',
    'payroll_specialist',
  ],
};

type Line = {
  id: string;
  managerId: string | null;
  userId: string | null;
  employmentStatus: string | null;
};

/**
 * Reporting-line access. Being a manager means having people under you,
 * not holding the "manager" role.
 */
@Injectable()
export class TeamScopeService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
    private readonly companySettings: CompanySettingsService,
  ) {}

  /** Every employee (any status) with their manager, cached per company version. */
  private lines(companyId: string): Promise<Line[]> {
    return this.cache.getOrSetVersioned(
      companyId,
      // v2: lines carry the employment status.
      ['team-scope', 'lines-v2'],
      () =>
        this.db
          .select({
            id: employees.id,
            managerId: employees.managerId,
            userId: employees.userId,
            employmentStatus: employees.employmentStatus,
          })
          .from(employees)
          .where(eq(employees.companyId, companyId))
          .execute(),
    );
  }

  /**
   * Whether anyone still employed is under this user, at any depth. That's
   * what makes someone a line manager, whatever their role.
   */
  async hasCurrentReports(companyId: string, userId: string) {
    const rows = await this.lines(companyId);
    const me = rows.find((row) => row.userId === userId)?.id;
    if (!me) return false;
    const below = await this.below(companyId, me);
    if (!below.size) return false;
    return rows.some(
      (row) =>
        below.has(row.id) &&
        (CURRENT_EMPLOYMENT_STATUSES as readonly string[]).includes(
          row.employmentStatus ?? '',
        ),
    );
  }

  /** Everyone's manager and login, for routing approvals. */
  allLines(companyId: string): Promise<Line[]> {
    return this.lines(companyId);
  }

  async employeeIdOfUser(
    companyId: string,
    userId: string,
  ): Promise<string | null> {
    const rows = await this.lines(companyId);
    return rows.find((row) => row.userId === userId)?.id ?? null;
  }

  seesEveryone(user: { role: string }, area: ScopeArea) {
    return COMPANY_WIDE[area].includes(user.role);
  }

  async employeeIdOf(user: User): Promise<string | null> {
    const rows = await this.lines(user.companyId);
    return rows.find((row) => row.userId === user.id)?.id ?? null;
  }

  /** Whether this employee record is the user's own. */
  async isOwnRecord(user: User, employeeId: string): Promise<boolean> {
    const rows = await this.lines(user.companyId);
    return rows.some((row) => row.id === employeeId && row.userId === user.id);
  }

  /**
   * People ask for things for themselves. Whoever sees everyone in the area
   * can also do it for somebody else.
   */
  async assertForSelf(
    user: User,
    area: ScopeArea,
    employeeId: string,
    message: string,
  ): Promise<void> {
    if (this.seesEveryone(user, area)) return;
    if (await this.isOwnRecord(user, employeeId)) return;
    throw new ForbiddenException(message);
  }

  /** Everyone below an employee, at any depth, not including them. */
  async below(companyId: string, employeeId: string): Promise<Set<string>> {
    const rows = await this.lines(companyId);
    const reportsOf = new Map<string, string[]>();
    for (const row of rows) {
      if (!row.managerId) continue;
      const list = reportsOf.get(row.managerId) ?? [];
      list.push(row.id);
      reportsOf.set(row.managerId, list);
    }
    const found = new Set<string>();
    const stack = [...(reportsOf.get(employeeId) ?? [])];
    while (stack.length) {
      const id = stack.pop()!;
      if (found.has(id) || id === employeeId) continue; // reporting loops
      found.add(id);
      stack.push(...(reportsOf.get(id) ?? []));
    }
    return found;
  }

  /**
   * The employees this user may see in an area: null means everyone;
   * otherwise themselves and everyone under them.
   */
  async visibleEmployeeIds(
    user: User,
    area: ScopeArea,
  ): Promise<Set<string> | null> {
    if (this.seesEveryone(user, area)) return null;
    const me = await this.employeeIdOf(user);
    if (!me) return new Set();
    const ids = await this.below(user.companyId, me);
    ids.add(me);
    return ids;
  }

  /** Keeps only rows about people the user may see. */
  async filter<T>(
    user: User,
    area: ScopeArea,
    rows: T[],
    employeeIdOf: (row: T) => string | null | undefined,
  ): Promise<T[]> {
    const visible = await this.visibleEmployeeIds(user, area);
    if (!visible || !Array.isArray(rows)) return rows;
    return rows.filter((row) => {
      const id = employeeIdOf(row);
      return Boolean(id && visible.has(id));
    });
  }

  /**
   * Stops a read, or a request, about someone outside the user's company or reporting line.
   * Also the company check for routes that look records up by ID alone.
   */
  async assertCanSee(
    user: User,
    area: ScopeArea,
    employeeId: string | null | undefined,
    message = 'You can only see yourself and people who report to you.',
  ): Promise<void> {
    const rows = await this.lines(user.companyId);
    if (employeeId && rows.some((row) => row.id === employeeId)) {
      if (this.seesEveryone(user, area)) return;
      if (await this.isOwnOrTeam(user, employeeId)) return;
    }
    throw new ForbiddenException(message);
  }

  /** Whether it's the user's own record, or someone's below them. */
  async isOwnOrTeam(user: User, employeeId: string): Promise<boolean> {
    const rows = await this.lines(user.companyId);
    const row = rows.find((line) => line.id === employeeId);
    if (!row) return false;
    if (row.userId === user.id) return true;
    if (await this.isUnder(user, employeeId)) return true;
    // The default manager stands in for people with no manager.
    return (
      (await this.lineManagerUserId(user.companyId, employeeId)) === user.id
    );
  }

  /** Whether the employee is somewhere under this user in the reporting line. */
  async isUnder(user: User, employeeId: string): Promise<boolean> {
    const me = await this.employeeIdOf(user);
    if (!me || me === employeeId) return false;
    return (await this.below(user.companyId, me)).has(employeeId);
  }

  /**
   * The user account that approves for someone's line manager: their manager,
   * else the company's default manager (Settings › Team and security).
   */
  async lineManagerUserId(
    companyId: string,
    employeeId: string,
  ): Promise<string | null> {
    const rows = await this.lines(companyId);
    const byId = new Map(rows.map((row) => [row.id, row]));
    const ownUserId = byId.get(employeeId)?.userId ?? null;
    const isLeaver = (row: Line | undefined) =>
      (LEAVER_EMPLOYMENT_STATUSES as readonly string[]).includes(
        row?.employmentStatus ?? '',
      );

    // Their manager, or the first one above them still employed: a manager
    // who has left can't approve anything.
    const seen = new Set<string>([employeeId]);
    let managerId = byId.get(employeeId)?.managerId ?? null;
    while (managerId && !seen.has(managerId)) {
      seen.add(managerId);
      const manager = byId.get(managerId);
      if (manager && !isLeaver(manager)) {
        if (manager.userId && manager.userId !== ownUserId) {
          return manager.userId;
        }
        break;
      }
      managerId = manager?.managerId ?? null;
    }

    const { defaultManager } =
      await this.companySettings.getDefaultManager(companyId);
    if (!defaultManager || defaultManager === employeeId) return null;
    // Stored as an employee ID; older companies may hold a user ID.
    const fallbackRow =
      byId.get(defaultManager) ??
      rows.find((row) => row.userId === defaultManager);
    if (!fallbackRow || isLeaver(fallbackRow)) return null;
    const fallback = fallbackRow.userId ?? null;
    return fallback === ownUserId ? null : fallback;
  }
}
