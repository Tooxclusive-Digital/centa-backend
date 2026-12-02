import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, gte, inArray, isNotNull, lte } from 'drizzle-orm';

import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { performanceCycles } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import { performanceGoalUpdates } from '../goals/schema/performance-goal-updates.schema';
import { performanceGoals } from '../goals/schema/performance-goals.schema';
import type {
  CreateObjectiveDto,
  UpdateObjectiveDto,
} from './dto/objectives.dto';
import { rollupObjectives } from './objective-rollup';
import { performanceObjectives } from './schema/performance-objectives.schema';
import { anyOf } from 'src/common/sql-any-of';

@Injectable()
export class ObjectivesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly audit: AuditService,
  ) {}

  private isHr(user: User) {
    return this.scope.seesEveryone(user, 'performance');
  }

  private async hasReports(user: User) {
    const me = await this.scope.employeeIdOf(user);
    return me ? (await this.scope.below(user.companyId, me)).size > 0 : false;
  }

  private async cycles(companyId: string) {
    return this.db
      .select({
        id: performanceCycles.id,
        name: performanceCycles.name,
        startDate: performanceCycles.startDate,
        endDate: performanceCycles.endDate,
      })
      .from(performanceCycles)
      .where(eq(performanceCycles.companyId, companyId))
      .orderBy(desc(performanceCycles.startDate))
      .limit(12)
      .execute();
  }

  private async currentCycleId(companyId: string) {
    const today = new Date().toISOString().slice(0, 10);
    const [cycle] = await this.db
      .select({ id: performanceCycles.id })
      .from(performanceCycles)
      .where(
        and(
          eq(performanceCycles.companyId, companyId),
          lte(performanceCycles.startDate, today),
          gte(performanceCycles.endDate, today),
        ),
      )
      .limit(1)
      .execute();
    return cycle?.id ?? null;
  }

  /** Everything in a cycle, flat, with rolled-up progress. Everyone can read it. */
  async overview(user: User, cycleId?: string) {
    const cycles = await this.cycles(user.companyId);
    const selected =
      cycleId ??
      (await this.currentCycleId(user.companyId)) ??
      cycles[0]?.id ??
      null;
    const [hr, reports] = [this.isHr(user), await this.hasReports(user)];
    const base = {
      cycleId: selected,
      cycles,
      canCreateCompany: hr,
      canCreateTeam: hr || reports,
    };
    if (!selected) return { ...base, objectives: [] };

    const objectives = await this.db
      .select()
      .from(performanceObjectives)
      .where(
        and(
          eq(performanceObjectives.companyId, user.companyId),
          eq(performanceObjectives.cycleId, selected),
          eq(performanceObjectives.isArchived, false),
        ),
      )
      .orderBy(performanceObjectives.createdAt)
      .execute();
    if (!objectives.length) return { ...base, objectives: [] };

    const goals = await this.db
      .select({
        id: performanceGoals.id,
        objectiveId: performanceGoals.objectiveId,
        sharedTaskId: performanceGoals.sharedTaskId,
      })
      .from(performanceGoals)
      .where(
        and(
          eq(performanceGoals.companyId, user.companyId),
          isNotNull(performanceGoals.objectiveId),
          inArray(
            performanceGoals.objectiveId,
            objectives.map((o) => o.id),
          ),
          eq(performanceGoals.isArchived, false),
          inArray(performanceGoals.status, ['active', 'completed']),
        ),
      )
      .execute();

    const latest = new Map<string, number>();
    if (goals.length) {
      const updates = await this.db
        .selectDistinctOn([performanceGoalUpdates.goalId], {
          goalId: performanceGoalUpdates.goalId,
          progress: performanceGoalUpdates.progress,
        })
        .from(performanceGoalUpdates)
        .where(
          anyOf(
            performanceGoalUpdates.goalId,
            goals.map((goal) => goal.id),
          ),
        )
        .orderBy(
          performanceGoalUpdates.goalId,
          desc(performanceGoalUpdates.createdAt),
        )
        .execute();
      for (const row of updates) latest.set(row.goalId, row.progress);
    }

    const rollup = rollupObjectives(
      objectives,
      goals.map((goal) => ({
        id: goal.id,
        objectiveId: goal.objectiveId as string,
        sharedTaskId: goal.sharedTaskId,
        progress: latest.get(goal.id) ?? 0,
      })),
    );

    return {
      ...base,
      objectives: objectives.map((objective) => ({
        id: objective.id,
        parentId: objective.parentId,
        level: objective.level,
        title: objective.title,
        description: objective.description,
        progress: rollup.get(objective.id)?.progress ?? null,
        taskCount: rollup.get(objective.id)?.taskCount ?? 0,
        canEdit: hr || objective.createdBy === user.id,
      })),
    };
  }

  async create(user: User, dto: CreateObjectiveDto) {
    if (dto.level === 'company' && !this.isHr(user)) {
      throw new ForbiddenException('Only HR can set company objectives.');
    }
    if (
      dto.level === 'team' &&
      !this.isHr(user) &&
      !(await this.hasReports(user))
    ) {
      throw new ForbiddenException('Only managers can set team objectives.');
    }

    const [cycle] = await this.db
      .select({ id: performanceCycles.id })
      .from(performanceCycles)
      .where(
        and(
          eq(performanceCycles.id, dto.cycleId),
          eq(performanceCycles.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!cycle) throw new BadRequestException('Cycle not found.');

    if (dto.parentId) {
      if (dto.level !== 'team') {
        throw new BadRequestException(
          'Only a team objective supports another.',
        );
      }
      await this.assertParent(user.companyId, dto.parentId, dto.cycleId);
    }

    const [created] = await this.db
      .insert(performanceObjectives)
      .values({
        companyId: user.companyId,
        cycleId: dto.cycleId,
        parentId: dto.parentId ?? null,
        level: dto.level,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        createdBy: user.id,
      })
      .returning()
      .execute();

    await this.audit.logAction({
      action: 'create',
      entity: 'performance_objective',
      entityId: created.id,
      userId: user.id,
      details: `Created ${dto.level} objective: ${created.title}`,
    });
    return created;
  }

  private async editable(user: User, id: string) {
    const [objective] = await this.db
      .select()
      .from(performanceObjectives)
      .where(
        and(
          eq(performanceObjectives.id, id),
          eq(performanceObjectives.companyId, user.companyId),
          eq(performanceObjectives.isArchived, false),
        ),
      )
      .limit(1)
      .execute();
    if (!objective) throw new NotFoundException('Objective not found.');
    if (!this.isHr(user) && objective.createdBy !== user.id) {
      throw new ForbiddenException('Only its creator or HR can change this.');
    }
    return objective;
  }

  /** A team objective supports a live company objective in its own cycle. */
  private async assertParent(
    companyId: string,
    parentId: string,
    cycleId: string,
  ) {
    const [parent] = await this.db
      .select({
        level: performanceObjectives.level,
        cycleId: performanceObjectives.cycleId,
      })
      .from(performanceObjectives)
      .where(
        and(
          eq(performanceObjectives.id, parentId),
          eq(performanceObjectives.companyId, companyId),
          eq(performanceObjectives.isArchived, false),
        ),
      )
      .limit(1)
      .execute();
    if (!parent || parent.level !== 'company' || parent.cycleId !== cycleId) {
      throw new BadRequestException(
        'Link to a company objective in this cycle.',
      );
    }
  }

  /**
   * The title, description and, for a team objective, the company objective
   * it supports. Its cycle and level stay: its tasks belong to that cycle.
   */
  async update(user: User, id: string, dto: UpdateObjectiveDto) {
    const objective = await this.editable(user, id);
    const changes: Partial<typeof performanceObjectives.$inferInsert> = {};
    if (dto.title?.trim()) changes.title = dto.title.trim();
    if (dto.description !== undefined) {
      changes.description = dto.description.trim() || null;
    }
    if (dto.parentId !== undefined) {
      if (dto.parentId && objective.level !== 'team') {
        throw new BadRequestException(
          'Only a team objective supports another.',
        );
      }
      if (dto.parentId) {
        await this.assertParent(
          user.companyId,
          dto.parentId,
          objective.cycleId,
        );
      }
      if (objective.level === 'team') changes.parentId = dto.parentId;
    }
    if (!Object.keys(changes).length) return objective;

    const [updated] = await this.db
      .update(performanceObjectives)
      .set(changes)
      .where(eq(performanceObjectives.id, id))
      .returning()
      .execute();
    await this.audit.logAction({
      action: 'update',
      entity: 'performance_objective',
      entityId: id,
      userId: user.id,
      details: `Edited ${objective.level} objective: ${updated.title}`,
      changes: {
        before: Object.fromEntries(
          Object.keys(changes).map((key) => [
            key,
            objective[key as keyof typeof objective],
          ]),
        ),
        after: changes,
      },
    });
    return updated;
  }

  /** Linked tasks stay, and just stop counting towards it. */
  async archive(user: User, id: string) {
    await this.editable(user, id);
    await this.db
      .update(performanceObjectives)
      .set({ isArchived: true })
      .where(eq(performanceObjectives.id, id))
      .execute();
    await this.audit.logAction({
      action: 'archive',
      entity: 'performance_objective',
      entityId: id,
      userId: user.id,
      details: 'Archived an objective',
    });
    return { id };
  }
}
