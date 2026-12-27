import {
  BadRequestException,
  Injectable,
  Logger,
  Inject,
} from '@nestjs/common';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { and, asc, eq, inArray, ne, notInArray } from 'drizzle-orm';
import * as jwt from 'jsonwebtoken';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { CacheService } from 'src/common/cache/cache.service';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import {
  companyLocations,
  departments,
  employees,
  employeeFinancials,
  jobRoles,
  users,
  PasswordResetToken,
  companies,
} from 'src/drizzle/schema';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';
import { payGroups } from 'src/modules/payroll/schema/pay-groups.schema';
import type { User } from 'src/common/types/user.type';
import { employeeCompensations } from './schema/compensation.schema';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { SalesCentaService } from 'src/modules/integrations/salescenta/salescenta.service';
import {
  closestName,
  isBlankRow,
  MAX_IMPORT_ROWS,
  norm,
  normaliseRow,
  parseDate,
  parseMoney,
  parseRole,
  parseStatus,
  parseYesNo,
  tidy,
  type ImportStatus,
} from './employee-import-fields';
import { reserveEmployeeNumbers } from './employee-numbers';
import {
  isLeaver,
  lastDayFor,
  LEAVER_EMPLOYMENT_STATUSES,
} from './employment-status';

/** Lists a row can name that the upload adds when they don't exist yet. */
export const NAME_LISTS = ['departments', 'jobRoles', 'locations'] as const;
export type NameList = (typeof NAME_LISTS)[number];

/**
 * What HR chose for names that don't exist yet: for each list, a new name
 * (as typed, any case) and the existing name to use instead. A new name left
 * out is added.
 */
export type ImportChoices = Partial<Record<NameList, Record<string, string>>>;

type Existing = {
  id: string;
  email: string;
  employeeNumber: string;
  userId: string | null;
  firstName: string;
  lastName: string;
  employmentStatus: string;
  jobRoleId: string | null;
  locationId: string | null;
  employmentStartDate: string;
};

type Warning = { rowIndex: number; field: string; message: string };

type FailedRow = {
  rowIndex: number;
  name?: string;
  employeeNumber?: string;
  email?: string;
  error: string;
};

/** A row that will be imported: new, or someone already on the staff. */
type Planned = {
  rowIndex: number;
  email: string;
  existing?: Existing;
  firstName?: string;
  lastName?: string;
  employeeNumber?: string;
  startDate?: string;
  status?: ImportStatus;
  confirmed?: boolean;
  /** Names as typed, for the three lists. */
  names: Partial<Record<NameList, string>>;
  /** Ids of names that already exist. */
  ids: Partial<Record<NameList, string>>;
  payGroupId?: string;
  grossSalary?: number;
  roleKey?: string;
  managerEmail?: string;
  isHeadOfDepartment: boolean;
};

type NewName = { name: string; rows: number; suggestion?: string };

type Plan = {
  rows: Planned[];
  failed: FailedRow[];
  warnings: Warning[];
  newNames: Record<NameList, NewName[]>;
  roleIdByKey: Map<string, string>;
  existingUserIdByEmail: Map<string, string>;
  salaryOnFile: Set<string>;
  defaultLocationId: string | null;
  defaultPayGroupId: string | null;
  managingDirectorJobRoleId: string | null;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STATUS_LABEL: Record<ImportStatus, string> = {
  active: 'Active',
  probation: 'Probation',
  on_leave: 'On leave',
  onboarding: 'Onboarding',
  resigned: 'Resigned',
  terminated: 'Terminated',
  inactive: 'Inactive',
};

const fullName = (first?: string | null, last?: string | null) =>
  [first, last].filter(Boolean).join(' ').trim();

@Injectable()
export class EmployeesBulkImportWriteService {
  private readonly logger = new Logger(EmployeesBulkImportWriteService.name);

  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly permissionService: PermissionsService,
    private readonly companySettingsService: CompanySettingsService,
    private readonly cacheService: CacheService,
    @InjectQueue('emailQueue') private readonly emailQueue: Queue,
    private readonly config: ConfigService,
    private readonly salescenta: SalesCentaService,
  ) {}

  private generateToken(payload: any): string {
    const jwtSecret = this.config.get('JWT_SECRET') || 'defaultSecret';
    return jwt.sign(payload, jwtSecret, { expiresIn: '1d' });
  }

  /**
   * What an upload would do, row by row, without saving anything: who is
   * added, who is updated, which rows are skipped and why, and the names
   * (departments, job roles, locations) it would add.
   */
  async check(user: User, rows: unknown[], choices: ImportChoices = {}) {
    const plan = await this.plan(user.companyId, rows, choices);
    const warningsByRow = new Map<number, string[]>();
    for (const w of plan.warnings) {
      warningsByRow.set(w.rowIndex, [
        ...(warningsByRow.get(w.rowIndex) ?? []),
        w.message,
      ]);
    }
    const results = [
      ...plan.rows.map((row) => ({
        rowIndex: row.rowIndex,
        name:
          fullName(row.firstName, row.lastName) ||
          fullName(row.existing?.firstName, row.existing?.lastName),
        email: row.email,
        action: row.existing ? ('update' as const) : ('add' as const),
        startDate: row.startDate,
        department: row.names.departments,
        jobRole: row.names.jobRoles,
        location: row.names.locations,
        warnings: warningsByRow.get(row.rowIndex) ?? [],
      })),
      ...plan.failed.map((row) => ({
        rowIndex: row.rowIndex,
        name: row.name ?? '',
        email: row.email ?? '',
        action: 'skip' as const,
        error: row.error,
        warnings: [] as string[],
      })),
    ].sort((a, b) => a.rowIndex - b.rowIndex);

    return {
      rows: results,
      counts: {
        add: plan.rows.filter((row) => !row.existing).length,
        update: plan.rows.filter((row) => row.existing).length,
        skip: plan.failed.length,
      },
      newNames: plan.newNames,
    };
  }

  /**
   * Adds the rows that can be added and updates people already on the staff
   * (matched by email); rows with a problem are skipped and listed. Names
   * that don't exist yet are added, unless `choices` maps them to existing
   * ones. Blank cells never clear what someone already has.
   */
  async bulkCreate(user: User, rows: unknown[], choices: ImportChoices = {}) {
    const t0 = Date.now();
    const companyId = user.companyId;
    const plan = await this.plan(companyId, rows, choices);
    const { warnings, failed } = plan;

    if (!plan.rows.length) {
      const first = failed[0];
      throw new BadRequestException({
        message: first
          ? `No rows could be added. Row ${first.rowIndex}: ${first.error}`
          : 'The file has no rows.',
        failedRows: failed,
      });
    }

    const toInsert = plan.rows.filter((row) => !row.existing);
    const toUpdate = plan.rows.filter((row) => row.existing);
    const toCreateUsers = toInsert.filter(
      (row) => !plan.existingUserIdByEmail.has(row.email),
    );

    const hashedPasswords = await Promise.all(
      toCreateUsers.map(() => bcrypt.hash(randomBytes(12).toString('hex'), 6)),
    );

    const result = await this.db.transaction(async (trx) => {
      // 1) Names that don't exist yet.
      const createdIds = await this.addNewNames(trx, companyId, plan);
      const idFor = (row: Planned, list: NameList) => {
        if (row.ids[list]) return row.ids[list];
        const typed = row.names[list];
        return typed ? createdIds[list].get(norm(typed)) : undefined;
      };

      // 2) Employee IDs for new people without one.
      const given = plan.rows
        .map((row) => row.employeeNumber)
        .filter(Boolean) as string[];
      const needNumbers = toInsert.filter((row) => !row.employeeNumber);
      const numbers = await reserveEmployeeNumbers(
        trx,
        companyId,
        needNumbers.length,
        given,
      );
      needNumbers.forEach((row, i) => (row.employeeNumber = numbers[i]));

      const roleIdFor = (key?: string) =>
        (key && plan.roleIdByKey.get(key)) || plan.roleIdByKey.get('employee')!;

      // 3) Sign-ins for new people.
      const createdUsers = toCreateUsers.length
        ? await trx
            .insert(users)
            .values(
              toCreateUsers.map((row, i) => ({
                email: row.email,
                firstName: row.firstName!,
                lastName: row.lastName!,
                password: hashedPasswords[i],
                companyRoleId: roleIdFor(row.roleKey),
                companyId,
              })),
            )
            .returning({ id: users.id, email: users.email })
            .execute()
        : [];

      const expires_at = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const leavers = new Set(
        toInsert.filter((row) => isLeaver(row.status)).map((row) => row.email),
      );
      const invited = createdUsers.filter(
        (u) => !leavers.has(u.email.toLowerCase()),
      );
      const inviteTokens = invited.map((u) => ({
        user_id: u.id,
        token: this.generateToken({
          sub: u.id,
          email: u.email,
          type: 'password_reset',
        }),
        expires_at,
        is_used: false,
      }));
      if (inviteTokens.length) {
        await trx.insert(PasswordResetToken).values(inviteTokens).execute();
      }

      const userIdByEmail = new Map(plan.existingUserIdByEmail);
      createdUsers.forEach((u) =>
        userIdByEmail.set(u.email.toLowerCase(), u.id),
      );

      // 4) New staff records.
      const createdEmps = toInsert.length
        ? await trx
            .insert(employees)
            .values(
              toInsert.map((row) => {
                const status = row.status ?? 'active';
                return {
                  companyId,
                  userId: userIdByEmail.get(row.email)!,
                  employeeNumber: row.employeeNumber!,
                  firstName: row.firstName!,
                  lastName: row.lastName!,
                  email: row.email,
                  employmentStatus: status,
                  employmentStartDate: row.startDate!,
                  confirmed:
                    row.confirmed ??
                    (status === 'active' || status === 'on_leave'),
                  departmentId: idFor(row, 'departments') ?? null,
                  jobRoleId: idFor(row, 'jobRoles') ?? null,
                  locationId: idFor(row, 'locations') ?? plan.defaultLocationId,
                  payGroupId: row.payGroupId ?? plan.defaultPayGroupId,
                };
              }),
            )
            .returning({ id: employees.id, email: employees.email })
            .execute()
        : [];

      // 5) People already on the staff: only what the row fills in changes.
      for (const row of toUpdate) {
        const existing = row.existing!;
        const set: Partial<typeof employees.$inferInsert> = {
          updatedAt: new Date(),
        };
        if (row.employeeNumber) set.employeeNumber = row.employeeNumber;
        if (row.firstName) set.firstName = row.firstName;
        if (row.lastName) set.lastName = row.lastName;
        if (row.startDate) set.employmentStartDate = row.startDate;
        if (row.status) {
          set.employmentStatus = row.status;
          Object.assign(set, lastDayFor(existing.employmentStatus, row.status));
        }
        if (row.confirmed !== undefined) set.confirmed = row.confirmed;
        const departmentId = idFor(row, 'departments');
        const jobRoleId = idFor(row, 'jobRoles');
        const locationId = idFor(row, 'locations');
        if (departmentId) set.departmentId = departmentId;
        if (jobRoleId) set.jobRoleId = jobRoleId;
        if (locationId) set.locationId = locationId;
        if (row.payGroupId) set.payGroupId = row.payGroupId;
        const userId = userIdByEmail.get(row.email);
        if (userId && !existing.userId) set.userId = userId;

        await trx
          .update(employees)
          .set(set)
          .where(eq(employees.id, existing.id))
          .execute();

        if (row.roleKey) {
          await trx
            .update(users)
            .set({ companyRoleId: roleIdFor(row.roleKey) })
            .where(
              and(eq(users.companyId, companyId), eq(users.email, row.email)),
            )
            .execute();
        }
      }

      const empIdByEmail = new Map(
        createdEmps.map((e) => [e.email.toLowerCase(), e.id]),
      );
      for (const row of toUpdate) empIdByEmail.set(row.email, row.existing!.id);

      // 6) Heads of department.
      for (const row of plan.rows.filter((r) => r.isHeadOfDepartment)) {
        const departmentId = idFor(row, 'departments');
        const employeeId = empIdByEmail.get(row.email);
        if (!departmentId || !employeeId) continue;
        await trx
          .update(departments)
          .set({ headId: employeeId })
          .where(
            and(
              eq(departments.id, departmentId),
              eq(departments.companyId, companyId),
            ),
          )
          .execute();
      }

      // 7) Managers, for rows that name one.
      const withManager = plan.rows.filter((row) => row.managerEmail);
      if (withManager.length) {
        const managerEmails = [
          ...new Set(withManager.map((row) => row.managerEmail!)),
        ];
        const onStaff = await trx
          .select({ id: employees.id, email: employees.email })
          .from(employees)
          .where(
            and(
              eq(employees.companyId, companyId),
              inArray(employees.email, managerEmails),
            ),
          )
          .execute();
        const staffIdByEmail = new Map(
          onStaff.map((m) => [m.email.toLowerCase(), m.id]),
        );

        this.assertNoCircularManagerChains(
          new Map(withManager.map((row) => [row.email, row.managerEmail!])),
        );

        const managerIdFor = (email: string) =>
          empIdByEmail.get(email) ?? staffIdByEmail.get(email);
        const standIn = withManager.some(
          (row) => !managerIdFor(row.managerEmail!),
        )
          ? await this.standInManager(
              trx,
              companyId,
              plan.rows.map((row) => ({
                email: row.email,
                firstName: row.firstName ?? row.existing?.firstName,
                lastName: row.lastName ?? row.existing?.lastName,
                jobRoleId:
                  idFor(row, 'jobRoles') ?? row.existing?.jobRoleId ?? null,
                status: row.status ?? row.existing?.employmentStatus ?? '',
              })),
              empIdByEmail,
              plan.managingDirectorJobRoleId,
              plan.roleIdByKey.get('super_admin') ?? null,
            )
          : null;

        for (const row of withManager) {
          const empId = empIdByEmail.get(row.email);
          if (!empId) continue;
          let managerId = managerIdFor(row.managerEmail!) ?? null;
          if (!managerId) {
            // Never their own manager, if they're the stand-in themselves.
            managerId = standIn && standIn.id !== empId ? standIn.id : null;
            warnings.push({
              rowIndex: row.rowIndex,
              field: 'Manager Email',
              message: managerId
                ? `Nobody has the email ${row.managerEmail}, so they report to ${standIn!.name} for now.`
                : `Nobody has the email ${row.managerEmail}, so they have no manager for now.`,
            });
          }
          await trx
            .update(employees)
            .set({ managerId })
            .where(eq(employees.id, empId))
            .execute();
        }
      }

      // 8) Pay: an empty bank record for each new person, and the salary
      // where the row gives one. Someone who already has a salary keeps it.
      if (createdEmps.length) {
        await trx
          .insert(employeeFinancials)
          .values(createdEmps.map((e) => ({ employeeId: e.id })))
          .execute();
      }
      const salaries = plan.rows.filter(
        (row) => row.grossSalary !== undefined && row.grossSalary > 0,
      );
      const salaryRows: (typeof employeeCompensations.$inferInsert)[] = [];
      for (const row of salaries) {
        const employeeId = empIdByEmail.get(row.email);
        if (!employeeId) continue;
        if (row.existing && plan.salaryOnFile.has(row.existing.id)) {
          warnings.push({
            rowIndex: row.rowIndex,
            field: 'Gross Salary',
            message:
              'Their salary wasn’t changed: they already have one. Change it on their profile.',
          });
          continue;
        }
        salaryRows.push({
          employeeId,
          grossSalary: row.grossSalary!,
          currency: 'NGN',
          payFrequency: 'Monthly',
          effectiveDate:
            row.startDate ??
            row.existing?.employmentStartDate ??
            new Date().toISOString().slice(0, 10),
        });
      }
      if (salaryRows.length) {
        await trx.insert(employeeCompensations).values(salaryRows).execute();
      }

      await this.companySettingsService.setOnboardingTask(
        companyId,
        'employees',
        'upload_employees',
        'done',
      );

      return {
        createdEmps,
        /** The ones who can be given access to other apps. */
        joined: createdEmps.filter((e) => !leavers.has(e.email.toLowerCase())),
        createdUsers,
        inviteTokens,
        createdIds,
        createdNames: {
          departments: createdIds.departments.size,
          jobRoles: createdIds.jobRoles.size,
          locations: createdIds.locations.size,
        },
      };
    });

    try {
      await this.cacheService.bumpCompanyVersion(companyId);
      await this.cacheService.invalidateTags([
        'employees:list',
        'employees:summary',
      ]);
    } catch {}

    // Existing staff the upload changed: a new job or office, or marked as
    // left, is asked about in SalesCenta (never switched off from a CSV).
    const linked =
      toUpdate.length > 0 &&
      (await this.salescenta.inUse(companyId).catch(() => false));
    for (const row of linked ? toUpdate : []) {
      const before = row.existing!;
      await this.salescenta.employeeChanged(
        companyId,
        {
          id: before.id,
          employmentStatus: before.employmentStatus,
          jobRoleId: before.jobRoleId,
          locationId: before.locationId,
        },
        {
          employmentStatus: row.status,
          jobRoleId:
            row.ids.jobRoles ??
            (row.names.jobRoles &&
              result.createdIds.jobRoles.get(norm(row.names.jobRoles))),
          locationId:
            row.ids.locations ??
            (row.names.locations &&
              result.createdIds.locations.get(norm(row.names.locations))),
        },
        'bulk',
      );
    }

    await this.sendInvites(companyId, plan.rows, result);

    this.logger.log({
      op: 'employees.bulkCreate.done',
      companyId,
      added: result.createdEmps.length,
      updated: toUpdate.length,
      skipped: failed.length,
      durationMs: Date.now() - t0,
    });

    return {
      successCount: result.createdEmps.length,
      updatedCount: toUpdate.length,
      // For the step after an upload ("Who will use SalesCenta?").
      createdEmployeeIds: result.joined.map((e) => e.id),
      /** How many were emailed an invite: not people who have left. */
      invitedCount: result.inviteTokens.length,
      failedCount: failed.length,
      failedRows: failed,
      warnings,
      /** How many departments, job roles and locations were added. */
      addedNames: result.createdNames,
      // Never the invite tokens: each one lets whoever holds it set that
      // person's password. They only travel in the person's own email.
      durationMs: Date.now() - t0,
    };
  }

  // -----------------------------
  // Planning
  // -----------------------------

  private async plan(
    companyId: string,
    input: unknown[],
    choices: ImportChoices,
  ): Promise<Plan> {
    if (!Array.isArray(input)) {
      throw new BadRequestException('No rows provided.');
    }
    const raw = input
      .map((value, i) => ({
        rowIndex: i + 1,
        value: (value ?? {}) as Record<string, unknown>,
      }))
      .filter((row) => !isBlankRow(row.value));
    if (!raw.length) throw new BadRequestException('The file has no rows.');
    if (input.length > MAX_IMPORT_ROWS) {
      throw new BadRequestException(
        `Upload at most ${MAX_IMPORT_ROWS} people at a time.`,
      );
    }

    const parsed = raw.map((row) => ({
      rowIndex: row.rowIndex,
      cells: normaliseRow(row.value),
    }));

    const [allDepts, allRoles, allLocations, allPayGroups, permissionRoles] =
      await Promise.all([
        this.db
          .select({ id: departments.id, name: departments.name })
          .from(departments)
          .where(eq(departments.companyId, companyId))
          .execute(),
        this.db
          .select({ id: jobRoles.id, name: jobRoles.title })
          .from(jobRoles)
          .where(eq(jobRoles.companyId, companyId))
          .execute(),
        this.db
          .select({
            id: companyLocations.id,
            name: companyLocations.name,
            isActive: companyLocations.isActive,
            isPrimary: companyLocations.isPrimary,
          })
          .from(companyLocations)
          .where(eq(companyLocations.companyId, companyId))
          .execute(),
        this.db
          .select({ id: payGroups.id, name: payGroups.name })
          .from(payGroups)
          .where(
            and(
              eq(payGroups.companyId, companyId),
              eq(payGroups.isDeleted, false),
            ),
          )
          .execute(),
        this.permissionService.getRolesByCompany(companyId),
      ]);

    // Active locations win over closed ones with the same name.
    const activeLocations = allLocations.filter((l) => l.isActive !== false);
    const lists: Record<NameList, { id: string; name: string }[]> = {
      departments: allDepts,
      jobRoles: allRoles,
      locations: [
        ...allLocations.filter((l) => l.isActive === false),
        ...activeLocations,
      ],
    };
    const idByName = Object.fromEntries(
      NAME_LISTS.map((list) => [
        list,
        new Map(lists[list].map((item) => [norm(item.name), item.id])),
      ]),
    ) as Record<NameList, Map<string, string>>;
    const payGroupByName = new Map(
      allPayGroups.map((g) => [norm(g.name), g.id]),
    );
    const roleIdByKey = new Map(
      permissionRoles.map((r) => [norm(r.name), r.id]),
    );
    const primary =
      activeLocations.find((l) => l.isPrimary) ??
      (activeLocations.length === 1 ? activeLocations[0] : undefined);

    const choiceFor = (list: NameList, typed: string) => {
      const picks = choices?.[list] ?? {};
      for (const [name, use] of Object.entries(picks)) {
        if (norm(name) === norm(typed) && typeof use === 'string') {
          return idByName[list].get(norm(use));
        }
      }
      return undefined;
    };

    // Who and what the file names that already exists.
    const emails = [
      ...new Set(
        parsed
          .map((row) => row.cells.email?.toLowerCase())
          .filter((email): email is string => !!email && EMAIL.test(email)),
      ),
    ];
    // inArray needs at least one value; '' matches nobody.
    if (!emails.length) emails.push('');
    const [
      existingUsers,
      existingEmps,
      usersElsewhere,
      empsElsewhere,
      numbers,
    ] = await Promise.all([
      this.db
        .select({ id: users.id, email: users.email })
        .from(users)
        .where(
          and(eq(users.companyId, companyId), inArray(users.email, emails)),
        )
        .execute(),
      this.db
        .select({
          id: employees.id,
          email: employees.email,
          employeeNumber: employees.employeeNumber,
          userId: employees.userId,
          firstName: employees.firstName,
          lastName: employees.lastName,
          employmentStatus: employees.employmentStatus,
          jobRoleId: employees.jobRoleId,
          locationId: employees.locationId,
          employmentStartDate: employees.employmentStartDate,
        })
        .from(employees)
        .where(
          and(
            eq(employees.companyId, companyId),
            inArray(employees.email, emails),
          ),
        )
        .execute(),
      this.db
        .select({ email: users.email })
        .from(users)
        .where(
          and(ne(users.companyId, companyId), inArray(users.email, emails)),
        )
        .execute(),
      this.db
        .select({ email: employees.email })
        .from(employees)
        .where(
          and(
            ne(employees.companyId, companyId),
            inArray(employees.email, emails),
          ),
        )
        .execute(),
      this.db
        .select({
          number: employees.employeeNumber,
          email: employees.email,
        })
        .from(employees)
        .where(eq(employees.companyId, companyId))
        .execute(),
    ]);

    const existingUserIdByEmail = new Map(
      existingUsers.map((u) => [u.email.toLowerCase(), u.id]),
    );
    const existingByEmail = new Map(
      existingEmps.map((e) => [e.email.toLowerCase(), e as Existing]),
    );
    const takenElsewhere = new Set(
      [...usersElsewhere, ...empsElsewhere].map((r) => r.email.toLowerCase()),
    );
    const numberOwner = new Map(
      numbers.map((r) => [
        r.number.trim().toUpperCase(),
        r.email.toLowerCase(),
      ]),
    );

    const salaryOnFile = new Set(
      existingEmps.length
        ? (
            await this.db
              .select({ employeeId: employeeCompensations.employeeId })
              .from(employeeCompensations)
              .where(
                inArray(
                  employeeCompensations.employeeId,
                  existingEmps.map((e) => e.id),
                ),
              )
              .execute()
          ).map((r) => r.employeeId)
        : [],
    );

    const rows: Planned[] = [];
    const failed: FailedRow[] = [];
    const warnings: Warning[] = [];
    const rowOfEmail = new Map<string, number>();
    const rowOfNumber = new Map<string, number>();
    const headOf = new Map<string, number>();

    for (const { rowIndex, cells } of parsed) {
      const email = cells.email?.toLowerCase();
      const existing = email ? existingByEmail.get(email) : undefined;
      const skip = (error: string) =>
        failed.push({
          rowIndex,
          name:
            fullName(cells.firstName, cells.lastName) ||
            fullName(existing?.firstName, existing?.lastName),
          email: cells.email,
          employeeNumber: cells.employeeNumber,
          error,
        });
      const warn = (field: string, message: string) =>
        warnings.push({ rowIndex, field, message });

      if (!email) {
        skip('Needs an email address.');
        continue;
      }
      if (!EMAIL.test(email)) {
        skip(`“${cells.email}” isn’t an email address.`);
        continue;
      }
      if (rowOfEmail.has(email)) {
        skip(`Same email as row ${rowOfEmail.get(email)}.`);
        continue;
      }
      if (takenElsewhere.has(email)) {
        skip(
          `${email} already has a Centa account with another company. Use a different email.`,
        );
        continue;
      }
      if (!existing && !cells.firstName) {
        skip('Needs a first name.');
        continue;
      }
      if (!existing && !cells.lastName) {
        skip('Needs a last name.');
        continue;
      }

      const employeeNumber = cells.employeeNumber?.trim();
      if (employeeNumber) {
        const key = employeeNumber.toUpperCase();
        if (rowOfNumber.has(key)) {
          skip(`Same employee ID as row ${rowOfNumber.get(key)}.`);
          continue;
        }
        const owner = numberOwner.get(key);
        if (owner && owner !== email) {
          skip(`Employee ID ${employeeNumber} already belongs to ${owner}.`);
          continue;
        }
      }

      let startDate: string | undefined;
      if (cells.startDate) {
        const date = parseDate(cells.startDate);
        if (!date) {
          skip(
            `Start date “${cells.startDate}” isn’t a date. Write it like 15/01/2024 or 2024-01-15.`,
          );
          continue;
        }
        startDate = date;
      } else if (!existing) {
        skip('Needs a start date.');
        continue;
      }

      let grossSalary: number | undefined;
      if (cells.grossSalary) {
        const amount = parseMoney(cells.grossSalary);
        if (amount === null || amount < 0) {
          skip(`Gross salary “${cells.grossSalary}” isn’t an amount.`);
          continue;
        }
        grossSalary = amount;
      }

      const managerEmail = cells.managerEmail?.toLowerCase();
      if (managerEmail && managerEmail === email) {
        skip('Someone can’t be their own manager.');
        continue;
      }

      let isHeadOfDepartment = false;
      if (cells.isHeadOfDepartment) {
        isHeadOfDepartment = parseYesNo(cells.isHeadOfDepartment) === true;
        const department = cells.department && norm(cells.department);
        if (isHeadOfDepartment && department) {
          if (headOf.has(department)) {
            skip(
              `Row ${headOf.get(department)} is already head of ${cells.department}.`,
            );
            continue;
          }
          headOf.set(department, rowIndex);
        }
      }

      let status: ImportStatus | undefined;
      if (cells.employmentStatus) {
        status = parseStatus(cells.employmentStatus) ?? undefined;
        if (!status) {
          warn(
            'Employment Status',
            existing
              ? `“${cells.employmentStatus}” isn’t a status Centa knows, so theirs wasn’t changed.`
              : `“${cells.employmentStatus}” isn’t a status Centa knows, so they’re ${STATUS_LABEL.active}.`,
          );
        } else if (isLeaver(status) && !isLeaver(existing?.employmentStatus)) {
          warn(
            'Employment Status',
            existing
              ? `${STATUS_LABEL[status]}, so they move to former staff.`
              : `${STATUS_LABEL[status]}, so they’re kept as former staff and aren’t invited.`,
          );
        }
      }

      let confirmed: boolean | undefined;
      if (cells.confirmed) {
        confirmed = parseYesNo(cells.confirmed) ?? undefined;
      }

      let roleKey: string | undefined;
      if (cells.role) {
        const key = parseRole(cells.role);
        if (key === 'super_admin') {
          warn(
            'Role',
            'Super admin can’t be given in an upload. Change their role in Settings.',
          );
        } else if (key && roleIdByKey.has(key)) {
          roleKey = key;
        } else {
          warn(
            'Role',
            existing
              ? `No access role called “${cells.role}”, so theirs wasn’t changed.`
              : `No access role called “${cells.role}”, so they get Employee.`,
          );
        }
      }

      let payGroupId: string | undefined;
      if (cells.payGroup) {
        payGroupId = payGroupByName.get(norm(cells.payGroup));
        if (!payGroupId) {
          warn(
            'Pay Group',
            `No pay group called “${cells.payGroup}”, so ${existing ? 'theirs wasn’t changed' : 'they have none for now'}. Pay groups are set up in Payroll settings.`,
          );
        }
      }

      const names: Planned['names'] = {};
      const ids: Planned['ids'] = {};
      const typedFor: Record<NameList, string | undefined> = {
        departments: cells.department,
        jobRoles: cells.jobRole,
        locations: cells.location,
      };
      for (const list of NAME_LISTS) {
        const typed = typedFor[list] && tidy(typedFor[list]);
        if (!typed) continue;
        names[list] = typed;
        const id = idByName[list].get(norm(typed)) ?? choiceFor(list, typed);
        if (id) ids[list] = id;
      }

      rowOfEmail.set(email, rowIndex);
      if (employeeNumber)
        rowOfNumber.set(employeeNumber.toUpperCase(), rowIndex);

      rows.push({
        rowIndex,
        email,
        existing,
        firstName: cells.firstName && tidy(cells.firstName),
        lastName: cells.lastName && tidy(cells.lastName),
        employeeNumber,
        startDate,
        status,
        confirmed,
        names,
        ids,
        payGroupId,
        grossSalary,
        roleKey,
        managerEmail,
        isHeadOfDepartment,
      });
    }

    // The names the rows would add, with the existing one each may mean.
    const newNames = Object.fromEntries(
      NAME_LISTS.map((list) => {
        const found = new Map<string, NewName>();
        for (const row of rows) {
          const typed = row.names[list];
          if (!typed || row.ids[list]) continue;
          const key = norm(typed);
          const entry = found.get(key);
          if (entry) entry.rows += 1;
          else {
            found.set(key, {
              name: typed,
              rows: 1,
              suggestion: closestName(
                typed,
                lists[list].map((item) => item.name),
              ),
            });
          }
        }
        return [list, [...found.values()]];
      }),
    ) as Record<NameList, NewName[]>;

    return {
      rows,
      failed,
      warnings,
      newNames,
      roleIdByKey,
      existingUserIdByEmail,
      salaryOnFile,
      defaultLocationId: primary?.id ?? null,
      defaultPayGroupId: allPayGroups.length === 1 ? allPayGroups[0].id : null,
      managingDirectorJobRoleId:
        idByName.jobRoles.get(norm('Managing Director')) ?? null,
    };
  }

  /** Adds the plan's new names; their ids by name (normalised). */
  private async addNewNames(trx: db, companyId: string, plan: Plan) {
    const ids = {
      departments: new Map<string, string>(),
      jobRoles: new Map<string, string>(),
      locations: new Map<string, string>(),
    } satisfies Record<NameList, Map<string, string>>;

    const {
      departments: newDepts,
      jobRoles: newRoles,
      locations: newLocs,
    } = plan.newNames;
    if (newDepts.length) {
      const created = await trx
        .insert(departments)
        .values(newDepts.map((d) => ({ companyId, name: d.name })))
        .returning({ id: departments.id, name: departments.name })
        .execute();
      created.forEach((d) => ids.departments.set(norm(d.name), d.id));
    }
    if (newRoles.length) {
      const created = await trx
        .insert(jobRoles)
        .values(newRoles.map((r) => ({ companyId, title: r.name })))
        .returning({ id: jobRoles.id, name: jobRoles.title })
        .execute();
      created.forEach((r) => ids.jobRoles.set(norm(r.name), r.id));
    }
    if (newLocs.length) {
      const created = await trx
        .insert(companyLocations)
        .values(newLocs.map((l) => ({ companyId, name: l.name })))
        .returning({ id: companyLocations.id, name: companyLocations.name })
        .execute();
      created.forEach((l) => ids.locations.set(norm(l.name), l.id));
    }
    return ids;
  }

  private async sendInvites(
    companyId: string,
    rows: Planned[],
    result: {
      createdUsers: { id: string; email: string }[];
      inviteTokens: { user_id: string; token: string }[];
    },
  ) {
    if (!result.createdUsers.length) return;
    const [{ name: companyName }] = await this.db
      .select({ name: companies.name })
      .from(companies)
      .where(eq(companies.id, companyId))
      .execute();

    const tokenByUserId = new Map(
      result.inviteTokens.map((t) => [t.user_id, t.token]),
    );
    const firstNameByEmail = new Map(
      rows.map((row) => [row.email, row.firstName ?? '']),
    );
    const baseUrl = this.config.get('EMPLOYEE_PORTAL_URL');

    await Promise.all(
      result.createdUsers.map((u) => {
        const token = tokenByUserId.get(u.id);
        if (!token) return Promise.resolve();
        // Never the link in a log: it signs them in, and logs are read by others.
        return this.emailQueue.add(
          'sendPasswordResetEmail',
          {
            email: u.email,
            name: firstNameByEmail.get(u.email.toLowerCase()) ?? '',
            companyName,
            role: 'Employee',
            resetLink: `${baseUrl}/reset-password/${token}`,
          },
          {
            attempts: 5,
            backoff: { type: 'exponential', delay: 2000 },
            removeOnComplete: true,
            removeOnFail: false,
          },
        );
      }),
    );
  }

  // -----------------------------
  // Helpers
  // -----------------------------

  private assertNoCircularManagerChains(mgrMap: Map<string, string>) {
    function hasCycle(start: string) {
      let cur = start;
      const visited = new Set<string>();
      while (mgrMap.has(cur)) {
        const mgr = mgrMap.get(cur)!;
        if (mgr === start || visited.has(mgr)) return true;
        visited.add(mgr);
        cur = mgr;
      }
      return false;
    }

    for (const [email] of mgrMap.entries()) {
      if (hasCycle(email)) {
        throw new BadRequestException(
          `${email} and their manager report to each other. Fix the Manager Email column and upload again.`,
        );
      }
    }
  }

  /**
   * Who someone reports to when their Manager Email matches nobody: the
   * Managing Director (in this import, else already on the staff), else the
   * company's super admin, whose sign-up gave them a staff record. Null when
   * there's none of them: the manager is then left blank.
   */
  private async standInManager(
    trx: db,
    companyId: string,
    people: {
      email: string;
      firstName?: string | null;
      lastName?: string | null;
      jobRoleId: string | null;
      status: string;
    }[],
    empIdByEmail: Map<string, string>,
    managingDirectorJobRoleId: string | null,
    superAdminRoleId: string | null,
  ): Promise<{ id: string; name: string } | null> {
    const name = (first?: string | null, last?: string | null) =>
      fullName(first, last) || 'the account owner';

    if (managingDirectorJobRoleId) {
      const md = people.find(
        (p) => p.jobRoleId === managingDirectorJobRoleId && !isLeaver(p.status),
      );
      const id = md && empIdByEmail.get(md.email);
      if (md && id) return { id, name: name(md.firstName, md.lastName) };

      const [onStaff] = await trx
        .select({
          id: employees.id,
          firstName: employees.firstName,
          lastName: employees.lastName,
        })
        .from(employees)
        .where(
          and(
            eq(employees.companyId, companyId),
            eq(employees.jobRoleId, managingDirectorJobRoleId),
            notInArray(employees.employmentStatus, LEAVER_EMPLOYMENT_STATUSES),
          ),
        )
        .orderBy(asc(employees.createdAt))
        .limit(1)
        .execute();
      if (onStaff) {
        return {
          id: onStaff.id,
          name: name(onStaff.firstName, onStaff.lastName),
        };
      }
    }

    if (!superAdminRoleId) return null;
    const [owner] = await trx
      .select({
        id: employees.id,
        firstName: employees.firstName,
        lastName: employees.lastName,
      })
      .from(users)
      .innerJoin(employees, eq(employees.userId, users.id))
      .where(
        and(
          eq(users.companyId, companyId),
          eq(users.companyRoleId, superAdminRoleId),
          eq(employees.companyId, companyId),
          notInArray(employees.employmentStatus, LEAVER_EMPLOYMENT_STATUSES),
        ),
      )
      .orderBy(asc(users.createdAt))
      .limit(1)
      .execute();
    return owner
      ? { id: owner.id, name: name(owner.firstName, owner.lastName) }
      : null;
  }
}
