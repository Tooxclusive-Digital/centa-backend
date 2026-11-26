import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, asc, desc, eq, or, sql } from 'drizzle-orm';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import {
  termination_checklist_items,
  termination_reasons,
  termination_sessions,
  termination_types,
} from 'src/drizzle/schema';
import { AuditService } from 'src/modules/audit/audit.service';
import type { User } from 'src/common/types/user.type';
import { OffboardingChecklistItemDto } from './dto/offboarding-checklist.dto';
import { CreateOffboardingConfigDto } from './dto/create-offboarding-config.dto';
import { UpdateOffboardingConfigDto } from './dto/update-offboarding-config.dto';

/*
 * Each company sees the shared defaults (isGlobal) plus its own types,
 * reasons and checklist items. It can change and delete only its own: the
 * defaults belong to every company.
 */

type ConfigTable =
  | typeof termination_types
  | typeof termination_reasons
  | typeof termination_checklist_items;

@Injectable()
export class OffboardingConfigService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
  ) {}

  // GET ALL CONFIGS
  async getAllTerminationConfig(companyId: string) {
    const [types, reasons, checklist] = await Promise.all([
      this.db
        .select()
        .from(termination_types)
        .where(
          or(
            eq(termination_types.companyId, companyId),
            eq(termination_types.isGlobal, true),
          ),
        ),

      this.db
        .select()
        .from(termination_reasons)
        .where(
          or(
            eq(termination_reasons.companyId, companyId),
            eq(termination_reasons.isGlobal, true),
          ),
        ),

      this.db
        .select()
        .from(termination_checklist_items)
        .where(
          or(
            eq(termination_checklist_items.companyId, companyId),
            eq(termination_checklist_items.isGlobal, true),
          ),
        )
        .orderBy(asc(termination_checklist_items.order)),
    ]);

    return {
      types,
      reasons,
      checklist,
    };
  }

  /** Fails unless the row is this company's own. */
  private async assertOwn(
    table: ConfigTable,
    id: string,
    companyId: string,
    label: string,
  ) {
    const [row] = await this.db
      .select({ companyId: table.companyId, isGlobal: table.isGlobal })
      .from(table)
      .where(eq(table.id, id));
    if (row?.isGlobal) {
      throw new BadRequestException(
        `That ${label} is a default shared by every company, so it can't be changed. Add your own instead.`,
      );
    }
    if (!row || row.companyId !== companyId) {
      throw new NotFoundException(`That ${label} doesn't exist.`);
    }
  }

  /** Names are unique among the company's own items and the defaults. */
  private async assertNameFree(
    table: ConfigTable,
    name: string,
    companyId: string,
    label: string,
    exceptId?: string,
  ) {
    const [clash] = await this.db
      .select({ id: table.id })
      .from(table)
      .where(
        and(
          sql`lower(${table.name}) = lower(${name.trim()})`,
          or(eq(table.companyId, companyId), eq(table.isGlobal, true)),
          exceptId ? sql`${table.id} <> ${exceptId}` : undefined,
        ),
      )
      .limit(1);
    if (clash) {
      throw new BadRequestException(`${label} "${name}" already exists.`);
    }
  }

  /** Offboardings that use a type or reason; deleting it would orphan them. */
  private async assertUnused(
    column:
      | typeof termination_sessions.terminationType
      | typeof termination_sessions.terminationReason,
    id: string,
    label: string,
  ) {
    const [used] = await this.db
      .select({ n: sql<number>`count(*)::int` })
      .from(termination_sessions)
      .where(eq(column, id));
    if (used.n > 0) {
      throw new BadRequestException(
        `That ${label} is used by ${used.n} offboarding${used.n === 1 ? '' : 's'}, so it can't be deleted.`,
      );
    }
  }

  // ---------------- TYPES --------------------
  async createType(user: User, dto: CreateOffboardingConfigDto) {
    const { companyId, id: userId } = user;
    await this.assertNameFree(
      termination_types,
      dto.name,
      companyId,
      'Termination type',
    );

    const type = await this.db
      .insert(termination_types)
      .values({ ...dto, companyId })
      .returning();

    await this.auditService.logAction({
      action: 'create',
      entity: 'termination_type',
      entityId: type[0].id,
      userId,
      details: 'Created termination type: ' + dto.name,
      changes: { name: dto.name, companyId },
    });

    return type;
  }

  async updateType(id: string, dto: UpdateOffboardingConfigDto, user: User) {
    await this.assertOwn(
      termination_types,
      id,
      user.companyId,
      'termination type',
    );
    if (dto.name) {
      await this.assertNameFree(
        termination_types,
        dto.name,
        user.companyId,
        'Termination type',
        id,
      );
    }

    const updated = await this.db
      .update(termination_types)
      .set({ name: dto.name, description: dto.description ?? null })
      .where(eq(termination_types.id, id))
      .returning();

    await this.auditService.logAction({
      action: 'update',
      entity: 'termination_type',
      entityId: id,
      userId: user.id,
      details: 'Updated termination type: ' + dto.name,
      changes: { name: dto.name },
    });

    return updated;
  }

  async deleteType(id: string, user: User) {
    await this.assertOwn(
      termination_types,
      id,
      user.companyId,
      'termination type',
    );
    await this.assertUnused(
      termination_sessions.terminationType,
      id,
      'termination type',
    );

    await this.db.delete(termination_types).where(eq(termination_types.id, id));

    await this.auditService.logAction({
      action: 'delete',
      entity: 'termination_type',
      entityId: id,
      userId: user.id,
      details: 'Deleted termination type with ID: ' + id,
      changes: { id },
    });
  }

  // --------------- REASONS -------------------
  async createReason(user: User, dto: CreateOffboardingConfigDto) {
    const { companyId, id: userId } = user;
    await this.assertNameFree(
      termination_reasons,
      dto.name,
      companyId,
      'Termination reason',
    );

    const reason = await this.db
      .insert(termination_reasons)
      .values({ ...dto, companyId })
      .returning();

    await this.auditService.logAction({
      action: 'create',
      entity: 'termination_reason',
      entityId: reason[0].id,
      userId,
      details: 'Created termination reason: ' + dto.name,
      changes: { name: dto.name, companyId },
    });

    return reason;
  }

  async updateReason(id: string, dto: UpdateOffboardingConfigDto, user: User) {
    await this.assertOwn(
      termination_reasons,
      id,
      user.companyId,
      'termination reason',
    );
    if (dto.name) {
      await this.assertNameFree(
        termination_reasons,
        dto.name,
        user.companyId,
        'Termination reason',
        id,
      );
    }

    const updated = await this.db
      .update(termination_reasons)
      .set({ name: dto.name, description: dto.description ?? null })
      .where(eq(termination_reasons.id, id))
      .returning();

    await this.auditService.logAction({
      action: 'update',
      entity: 'termination_reason',
      entityId: id,
      userId: user.id,
      details: 'Updated termination reason: ' + dto.name,
      changes: { name: dto.name },
    });

    return updated;
  }

  async deleteReason(id: string, user: User) {
    await this.assertOwn(
      termination_reasons,
      id,
      user.companyId,
      'termination reason',
    );
    await this.assertUnused(
      termination_sessions.terminationReason,
      id,
      'termination reason',
    );

    await this.db
      .delete(termination_reasons)
      .where(eq(termination_reasons.id, id));

    await this.auditService.logAction({
      action: 'delete',
      entity: 'termination_reason',
      entityId: id,
      userId: user.id,
      details: 'Deleted termination reason with ID: ' + id,
      changes: { id },
    });
  }

  // ----------- CHECKLIST ITEMS ---------------
  async createChecklistItem(user: User, dto: OffboardingChecklistItemDto) {
    const { companyId, id: userId } = user;
    await this.assertNameFree(
      termination_checklist_items,
      dto.name,
      companyId,
      'Checklist item',
    );

    // Company items go after the defaults and its own earlier ones.
    const [last] = await this.db
      .select({ order: termination_checklist_items.order })
      .from(termination_checklist_items)
      .where(
        or(
          eq(termination_checklist_items.companyId, companyId),
          eq(termination_checklist_items.isGlobal, true),
        ),
      )
      .orderBy(desc(termination_checklist_items.order))
      .limit(1);

    const [item] = await this.db
      .insert(termination_checklist_items)
      .values({
        name: dto.name.trim(),
        description: dto.description ?? null,
        assignee: dto.assignee ?? 'hr',
        dueOffsetDays: dto.dueOffsetDays ?? null,
        companyId,
        isGlobal: false,
        isAssetReturnStep: dto.isAssetReturnStep ?? false,
        order: (last?.order ?? 0) + 1,
        createdAt: new Date(),
      })
      .returning();

    await this.auditService.logAction({
      action: 'create',
      entity: 'termination_checklist_item',
      entityId: item.id,
      userId,
      details: 'Created checklist item: ' + dto.name,
      changes: { ...dto },
    });

    return item;
  }

  async updateChecklistItem(
    id: string,
    data: OffboardingChecklistItemDto,
    user: User,
  ) {
    await this.assertOwn(
      termination_checklist_items,
      id,
      user.companyId,
      'checklist item',
    );
    await this.assertNameFree(
      termination_checklist_items,
      data.name,
      user.companyId,
      'Checklist item',
      id,
    );

    const updateData = {
      name: data.name.trim(),
      description: data.description ?? null,
      isAssetReturnStep: data.isAssetReturnStep ?? false,
      assignee: data.assignee ?? 'hr',
      dueOffsetDays: data.dueOffsetDays ?? null,
    };

    const [updated] = await this.db
      .update(termination_checklist_items)
      .set(updateData)
      .where(eq(termination_checklist_items.id, id))
      .returning();

    await this.auditService.logAction({
      action: 'update',
      entity: 'termination_checklist_item',
      entityId: id,
      userId: user.id,
      details: 'Updated checklist item: ' + data.name,
      changes: updateData,
    });

    return updated;
  }

  async deleteChecklistItem(id: string, user: User) {
    await this.assertOwn(
      termination_checklist_items,
      id,
      user.companyId,
      'checklist item',
    );

    // Offboardings keep their own copies, so this doesn't touch them.
    await this.db
      .delete(termination_checklist_items)
      .where(eq(termination_checklist_items.id, id));

    await this.auditService.logAction({
      action: 'delete',
      entity: 'termination_checklist_item',
      entityId: id,
      userId: user.id,
      details: 'Deleted checklist item with ID: ' + id,
      changes: { id },
    });
  }
}
