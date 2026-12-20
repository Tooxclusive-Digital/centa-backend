import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, asc, eq, isNull, ne, sql } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import { companyValues } from '../schema/announcements.schema';
import type {
  CreateCompanyValueDto,
  UpdateCompanyValueDto,
} from './dto/feed.dto';

/** A short list people can remember; more and none of them stand out. */
export const MAX_COMPANY_VALUES = 10;

const columns = {
  id: companyValues.id,
  name: companyValues.name,
  description: companyValues.description,
  sortOrder: companyValues.sortOrder,
};

/** What a company stands for. A shoutout can name one. */
@Injectable()
export class CompanyValuesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly audit: AuditService,
  ) {}

  /** The values in use, in the company's order. */
  list(companyId: string) {
    return this.db
      .select(columns)
      .from(companyValues)
      .where(
        and(
          eq(companyValues.companyId, companyId),
          isNull(companyValues.archivedAt),
        ),
      )
      .orderBy(asc(companyValues.sortOrder), asc(companyValues.name))
      .execute();
  }

  /** A value in use, or a 404. */
  async findActive(companyId: string, id: string) {
    const [value] = await this.db
      .select(columns)
      .from(companyValues)
      .where(
        and(
          eq(companyValues.id, id),
          eq(companyValues.companyId, companyId),
          isNull(companyValues.archivedAt),
        ),
      )
      .limit(1)
      .execute();
    if (!value) throw new NotFoundException('That value no longer exists.');
    return value;
  }

  private async assertNameFree(
    companyId: string,
    name: string,
    exceptId?: string,
  ) {
    const [taken] = await this.db
      .select({ id: companyValues.id })
      .from(companyValues)
      .where(
        and(
          eq(companyValues.companyId, companyId),
          isNull(companyValues.archivedAt),
          sql`lower(${companyValues.name}) = lower(${name})`,
          exceptId ? ne(companyValues.id, exceptId) : undefined,
        ),
      )
      .limit(1)
      .execute();
    if (taken) throw new BadRequestException(`“${name}” is already a value.`);
  }

  async create(dto: CreateCompanyValueDto, user: User) {
    const name = dto.name.trim();
    if (!name) throw new BadRequestException('Give the value a name.');

    const current = await this.list(user.companyId);
    if (current.length >= MAX_COMPANY_VALUES) {
      throw new BadRequestException(
        `A company can have up to ${MAX_COMPANY_VALUES} values.`,
      );
    }
    await this.assertNameFree(user.companyId, name);

    const nextOrder = current.length
      ? Math.max(...current.map((value) => value.sortOrder)) + 1
      : 0;
    const [created] = await this.db
      .insert(companyValues)
      .values({
        companyId: user.companyId,
        name,
        description: dto.description?.trim() || null,
        sortOrder: nextOrder,
      })
      .returning(columns)
      .execute();

    await this.audit.logAction({
      action: 'create',
      entity: 'company_value',
      entityId: created.id,
      userId: user.id,
      details: `Added the company value “${created.name}”`,
    });
    return created;
  }

  async update(id: string, dto: UpdateCompanyValueDto, user: User) {
    await this.findActive(user.companyId, id);
    const name = dto.name?.trim();
    if (dto.name !== undefined && !name) {
      throw new BadRequestException('Give the value a name.');
    }
    if (name) await this.assertNameFree(user.companyId, name, id);

    const [updated] = await this.db
      .update(companyValues)
      .set({
        ...(name ? { name } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description.trim() || null }
          : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
        updatedAt: new Date(),
      })
      .where(eq(companyValues.id, id))
      .returning(columns)
      .execute();

    await this.audit.logAction({
      action: 'update',
      entity: 'company_value',
      entityId: id,
      userId: user.id,
      details: `Changed the company value “${updated.name}”`,
    });
    return updated;
  }

  /** Stops it being chosen. Shoutouts that named it keep the name. */
  async archive(id: string, user: User) {
    const value = await this.findActive(user.companyId, id);
    await this.db
      .update(companyValues)
      .set({ archivedAt: new Date(), updatedAt: new Date() })
      .where(eq(companyValues.id, id))
      .execute();

    await this.audit.logAction({
      action: 'delete',
      entity: 'company_value',
      entityId: id,
      userId: user.id,
      details: `Removed the company value “${value.name}”`,
    });
    return { id };
  }
}
