import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { and, eq, getTableColumns } from 'drizzle-orm';
import { AuditService } from 'src/modules/audit/audit.service';
import { assertOwn } from 'src/common/records/own-records';
import type { User } from 'src/common/types/user.type';
import { payGroupAllowances } from '../schema/pay-group-allowances.schema';
import { payGroups } from 'src/modules/payroll/schema/pay-groups.schema';
import { CreateAllowanceDto } from './dto/create-allowance.dto';
import { UpdateAllowanceDto } from './dto/update-allowance.dto';

@Injectable()
export class AllowancesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
  ) {}

  // ------------------------
  // helpers
  // ------------------------
  private cents(n?: number | null) {
    return n != null ? Math.round(n * 100) : 0;
  }

  // ------------------------
  // create
  // ------------------------
  /** Create a new allowance for a pay group */
  async create(dto: CreateAllowanceDto, user: User) {
    if (dto.valueType === 'percentage' && dto.percentage == null) {
      throw new BadRequestException(
        'percentage is required for percentage-type allowance',
      );
    }
    if (dto.valueType === 'fixed' && dto.fixedAmount == null) {
      throw new BadRequestException(
        'fixedAmount is required for fixed-type allowance',
      );
    }

    await assertOwn(
      this.db,
      payGroups,
      dto.payGroupId,
      user.companyId,
      'Pay group',
    );

    const [inserted] = await this.db
      .insert(payGroupAllowances)
      .values({
        payGroupId: dto.payGroupId,
        allowanceType: dto.allowanceType,
        valueType: dto.valueType,
        percentage: dto.percentage ?? '0.00',
        fixedAmount: this.cents(dto.fixedAmount),
      })
      .returning()
      .execute();

    await this.auditService.logAction({
      action: 'create',
      entity: 'pay_group_allowance',
      entityId: inserted.id,
      userId: user.id,
      details: `Created allowance ${inserted.allowanceType} for pay group ${dto.payGroupId}`,
      changes: {
        payGroupId: dto.payGroupId,
        allowanceType: dto.allowanceType,
        valueType: dto.valueType,
        percentage: dto.percentage ?? '0.00',
        fixedAmount: dto.fixedAmount ?? 0,
      },
    });

    return inserted;
  }

  // ------------------------
  // read
  // ------------------------
  // An allowance belongs to a pay group, and the pay group to the company.

  /** Every allowance on the company's pay groups. */
  async findAll(companyId: string) {
    return await this.db
      .select(getTableColumns(payGroupAllowances))
      .from(payGroupAllowances)
      .innerJoin(payGroups, eq(payGroups.id, payGroupAllowances.payGroupId))
      .where(eq(payGroups.companyId, companyId))
      .execute();
  }

  /** One of the company's allowances. */
  async findOne(id: string, companyId: string) {
    const [allowance] = await this.db
      .select(getTableColumns(payGroupAllowances))
      .from(payGroupAllowances)
      .innerJoin(payGroups, eq(payGroups.id, payGroupAllowances.payGroupId))
      .where(
        and(eq(payGroupAllowances.id, id), eq(payGroups.companyId, companyId)),
      )
      .execute();
    if (!allowance) throw new NotFoundException('Allowance not found');
    return allowance;
  }

  // ------------------------
  // update
  // ------------------------
  /** Update an existing allowance */
  async update(id: string, dto: UpdateAllowanceDto, user: User) {
    await this.findOne(id, user.companyId);
    await assertOwn(
      this.db,
      payGroups,
      dto.payGroupId,
      user.companyId,
      'Pay group',
    );

    if (dto.valueType === 'percentage' && dto.percentage == null) {
      throw new BadRequestException(
        'percentage is required for percentage-type allowance',
      );
    }
    if (dto.valueType === 'fixed' && dto.fixedAmount == null) {
      throw new BadRequestException(
        'fixedAmount is required for fixed-type allowance',
      );
    }

    const payload: Partial<UpdateAllowanceDto & { fixedAmount: number }> = {
      ...dto,
    };
    if (dto.fixedAmount != null) {
      payload.fixedAmount = this.cents(dto.fixedAmount);
    }

    await this.db
      .update(payGroupAllowances)
      .set(payload as any)
      .where(eq(payGroupAllowances.id, id))
      .execute();

    await this.auditService.logAction({
      action: 'update',
      entity: 'pay_group_allowance',
      entityId: id,
      userId: user.id,
      details: `Updated allowance ${id}`,
      changes: { ...dto },
    });

    return { message: 'Allowance updated successfully' };
  }

  // ------------------------
  // delete
  // ------------------------
  /** Remove an allowance */
  async remove(id: string, user: User) {
    await this.findOne(id, user.companyId);

    await this.db
      .delete(payGroupAllowances)
      .where(eq(payGroupAllowances.id, id))
      .execute();

    await this.auditService.logAction({
      action: 'delete',
      entity: 'pay_group_allowance',
      entityId: id,
      userId: user.id,
      details: `Deleted allowance ${id}`,
      changes: { id },
    });

    return { message: 'Allowance deleted successfully' };
  }
}
