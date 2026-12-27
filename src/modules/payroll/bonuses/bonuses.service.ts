import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { and, desc, eq, sql } from 'drizzle-orm';

import { AuditService } from 'src/modules/audit/audit.service';
import { CacheService } from 'src/common/cache/cache.service';

import { assertOwn } from 'src/common/records/own-records';
import type { User } from 'src/common/types/user.type';
import { employees } from 'src/drizzle/schema';
import { payrollBonuses } from '../schema/payroll-bonuses.schema';

import { CreateBonusDto } from './dto/create-bonus.dto';
import { UpdateBonusDto } from './dto/update-bonus.dto';
import { PushNotificationService } from 'src/modules/notification/services/push-notification.service';

@Injectable()
export class BonusesService {
  constructor(
    @Inject(DRIZZLE) private db: db,
    private auditService: AuditService,
    private cache: CacheService,
    private readonly push: PushNotificationService,
  ) {}

  // -------------------------------------------------------
  // helpers
  // -------------------------------------------------------
  private async getCompanyIdByBonusId(bonusId: string): Promise<string> {
    const [row] = await this.db
      .select({ companyId: payrollBonuses.companyId })
      .from(payrollBonuses)
      .where(eq(payrollBonuses.id, bonusId))
      .limit(1)
      .execute();

    if (!row?.companyId) throw new NotFoundException('Bonus not found');
    return row.companyId;
  }

  // -------------------------------------------------------
  // create
  // -------------------------------------------------------
  async create(user: User, dto: CreateBonusDto) {
    await assertOwn(
      this.db,
      employees,
      dto.employeeId,
      user.companyId,
      'Employee',
    );

    const result = await this.db
      .insert(payrollBonuses)
      .values({
        bonusType: dto.bonusType,
        companyId: user.companyId,
        createdBy: user.id,
        effectiveDate: dto.effectiveDate,
        amount: dto.amount,
        employeeId: dto.employeeId,
      })
      .returning()
      .execute();

    await this.auditService.logAction({
      userId: user.id,
      action: 'create',
      entity: 'payroll_bonuses',
      details: 'Created a bonus',
      entityId: result[0].id,
      changes: {
        bonusType: dto.bonusType,
        amount: dto.amount,
        employeeId: dto.employeeId,
        effectiveDate: dto.effectiveDate,
      },
    });

    await this.push.createAndSendToEmployee(dto.employeeId, {
      title: 'New Bonus Added',
      body: `You have been awarded a ${dto.bonusType} bonus of ${dto.amount} `,
      route: '/screens/dashboard/payroll/bonus-details',
      data: {},
      type: 'message',
    });

    // Invalidate caches (version bump + tag sets)
    await this.cache.bumpCompanyVersion(user.companyId);
    await this.cache.invalidateTags([
      'bonuses:active',
      `employee:${dto.employeeId}:bonuses`,
    ]);

    return result;
  }

  // -------------------------------------------------------
  // read
  // -------------------------------------------------------
  async findAll(companyId: string) {
    // Not cached: a pay run changes the month without touching the bonus.
    return this.db
      .select({
        id: payrollBonuses.id,
        employee_id: payrollBonuses.employeeId,
        amount: payrollBonuses.amount,
        bonus_type: payrollBonuses.bonusType,
        first_name: employees.firstName,
        last_name: employees.lastName,
        effective_date: payrollBonuses.effectiveDate,
        status: payrollBonuses.status,
        /** The month of the run it's in. Null: the next run takes it. */
        payroll_month: sql<string | null>`coalesce(
          (select p.payroll_month from payroll p
           where p.employee_id = payroll_bonuses.employee_id
             and p.bonus_items @> jsonb_build_array(
               jsonb_build_object('id', payroll_bonuses.id))
           limit 1),
          case when not payroll_bonuses.carry_over
            then to_char(payroll_bonuses.effective_date, 'YYYY-MM') end
        )`,
      })
      .from(payrollBonuses)
      .leftJoin(employees, eq(payrollBonuses.employeeId, employees.id))
      .where(
        and(
          eq(payrollBonuses.companyId, companyId),
          eq(payrollBonuses.status, 'active'),
        ),
      )
      .orderBy(desc(payrollBonuses.effectiveDate), payrollBonuses.id)
      .execute();
  }

  async findOne(bonusId: string, companyId: string) {
    if ((await this.getCompanyIdByBonusId(bonusId)) !== companyId) {
      throw new NotFoundException('Bonus not found');
    }
    return this.cache.getOrSetVersioned(
      companyId,
      ['bonus', bonusId],
      async () => {
        const result = await this.db
          .select({})
          .from(payrollBonuses)
          .where(eq(payrollBonuses.id, bonusId))
          .execute();

        if (result.length === 0) {
          throw new NotFoundException('Bonus not found');
        }
        return result;
      },
      { tags: [`bonus:${bonusId}`] },
    );
  }

  async findAllEmployeeBonuses(companyId: string, employee_id: string) {
    return this.cache.getOrSetVersioned(
      companyId,
      ['employee', employee_id, 'bonuses', 'active'],
      async () => {
        return await this.db
          .select({
            id: payrollBonuses.id,
            employee_id: payrollBonuses.employeeId,
            amount: payrollBonuses.amount,
            bonus_type: payrollBonuses.bonusType,
            effective_date: payrollBonuses.effectiveDate,
          })
          .from(payrollBonuses)
          .where(
            and(
              eq(payrollBonuses.companyId, companyId),
              eq(payrollBonuses.employeeId, employee_id),
              eq(payrollBonuses.status, 'active'),
            ),
          )
          .execute();
      },
      { tags: ['bonuses:active', `employee:${employee_id}:bonuses`] },
    );
  }

  // -------------------------------------------------------
  // update
  // -------------------------------------------------------
  async update(bonusId: string, dto: UpdateBonusDto, user: User) {
    await this.findOne(bonusId, user.companyId); // ensures it's theirs

    const [updated] = await this.db
      .update(payrollBonuses)
      .set({
        amount: dto.amount,
        bonusType: dto.bonusType,
      })
      .where(eq(payrollBonuses.id, bonusId))
      .returning()
      .execute();

    await this.auditService.logAction({
      userId: user.id,
      action: 'update',
      entity: 'payroll_bonuses',
      details: 'Updated a bonus',
      entityId: bonusId,
      changes: {
        amount: dto.amount,
        bonusType: dto.bonusType,
      },
    });

    const companyId = await this.getCompanyIdByBonusId(bonusId);
    await this.cache.bumpCompanyVersion(companyId);
    await this.cache.invalidateTags([
      `bonus:${bonusId}`,
      'bonuses:active',
      `employee:${updated.employeeId}:bonuses`,
    ]);

    return updated;
  }

  // -------------------------------------------------------
  // delete (soft)
  // -------------------------------------------------------
  async remove(user: User, bonusId: string) {
    const existing = await this.findOne(bonusId, user.companyId); // cached; also validates
    const [current] = existing as Array<{
      employeeId: string;
      companyId: string;
    }>;

    const result = await this.db
      .update(payrollBonuses)
      .set({
        status: 'inactive',
      })
      .where(
        and(
          eq(payrollBonuses.companyId, user.companyId),
          eq(payrollBonuses.id, bonusId),
        ),
      )
      .returning()
      .execute();

    await this.auditService.logAction({
      userId: user.id,
      action: 'delete',
      entity: 'payroll_bonuses',
      details: 'Deleted a bonus',
      entityId: bonusId,
      changes: { status: 'inactive' },
    });

    await this.cache.bumpCompanyVersion(user.companyId);
    await this.cache.invalidateTags([
      `bonus:${bonusId}`,
      'bonuses:active',
      `employee:${current?.employeeId ?? result[0]?.employeeId}:bonuses`,
    ]);

    return result;
  }
}
