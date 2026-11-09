import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, inArray } from 'drizzle-orm';

import { ApprovalRoutingService } from 'src/common/approvals/approval-routing.service';
import { CacheService } from 'src/common/cache/cache.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { employees } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import type { RecommendProbationDto } from './dto/recommend-probation.dto';
import { probationReviews } from './schema/probation-reviews.schema';

const OUTCOME = {
  confirm: 'confirmed',
  extend: 'extended',
  end: 'ended',
} as const;

/** The manager recommends how probation ends; HR makes the decision. */
@Injectable()
export class ProbationService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly routing: ApprovalRoutingService,
    private readonly cache: CacheService,
    private readonly audit: AuditService,
  ) {}

  async recommend(user: User, employeeId: string, dto: RecommendProbationDto) {
    const [employee] = await this.db
      .select({
        id: employees.id,
        probationEndDate: employees.probationEndDate,
        employmentStatus: employees.employmentStatus,
        confirmed: employees.confirmed,
      })
      .from(employees)
      .where(
        and(
          eq(employees.id, employeeId),
          eq(employees.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!employee) throw new NotFoundException('Employee not found.');
    if (
      employee.employmentStatus !== 'probation' &&
      employee.confirmed !== false
    ) {
      throw new BadRequestException('This person isn’t on probation.');
    }

    const approver = await this.scope.lineManagerUserId(
      user.companyId,
      employeeId,
    );
    const acting = await this.routing.canActFor(user, approver, null);
    if (!acting && !this.scope.seesEveryone(user, 'performance')) {
      throw new ForbiddenException(
        'Only their line manager can recommend this.',
      );
    }

    if (dto.recommendation === 'extend') {
      const current = employee.probationEndDate?.slice(0, 10);
      if (!dto.newEndDate) {
        throw new BadRequestException('Choose the new end date.');
      }
      if (current && dto.newEndDate.slice(0, 10) <= current) {
        throw new BadRequestException(
          'The new end date must be after the current one.',
        );
      }
    }

    const [open] = await this.db
      .select({ id: probationReviews.id })
      .from(probationReviews)
      .where(
        and(
          eq(probationReviews.employeeId, employeeId),
          eq(probationReviews.status, 'awaiting_hr'),
        ),
      )
      .limit(1)
      .execute();
    if (open) {
      throw new BadRequestException('A recommendation is already with HR.');
    }

    const [created] = await this.db
      .insert(probationReviews)
      .values({
        companyId: user.companyId,
        employeeId,
        probationEndDate: employee.probationEndDate?.slice(0, 10) ?? null,
        recommendation: dto.recommendation,
        newEndDate:
          dto.recommendation === 'extend'
            ? (dto.newEndDate as string).slice(0, 10)
            : null,
        managerNote: dto.note?.trim() || null,
        recommendedBy: user.id,
      })
      .returning()
      .execute();

    await this.audit.logAction({
      action: 'create',
      entity: 'probation_review',
      entityId: created.id,
      userId: user.id,
      details: `Recommended: ${dto.recommendation} probation`,
      changes: { employeeId, recommendation: dto.recommendation },
    });
    await this.cache.bumpCompanyVersion(user.companyId);
    return created;
  }

  /** HR's call, from the inbox. Rejecting sends it back to the manager. */
  async decide(
    user: User,
    id: string,
    approve: boolean,
    note: string | undefined,
  ) {
    const [review] = await this.db
      .select()
      .from(probationReviews)
      .where(
        and(
          eq(probationReviews.id, id),
          eq(probationReviews.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!review) throw new NotFoundException('Recommendation not found.');
    if (review.status !== 'awaiting_hr') {
      throw new BadRequestException('This has already been decided.');
    }
    const acting = await this.routing.canActForRole(
      user,
      'hr_manager',
      ['admin', 'super_admin'],
      review.recommendedAt,
    );
    if (!acting) {
      throw new ForbiddenException('Only HR can decide this.');
    }

    const recommendation = review.recommendation as keyof typeof OUTCOME;
    const status = approve ? OUTCOME[recommendation] : 'sent_back';

    await this.db.transaction(async (tx) => {
      await tx
        .update(probationReviews)
        .set({
          status,
          decidedBy: user.id,
          decidedAt: new Date(),
          decisionNote: note?.trim() || null,
        })
        .where(eq(probationReviews.id, id));

      if (approve && recommendation === 'confirm') {
        await tx
          .update(employees)
          .set({ confirmed: true, employmentStatus: 'active' })
          .where(eq(employees.id, review.employeeId));
      }
      if (approve && recommendation === 'extend') {
        await tx
          .update(employees)
          .set({ probationEndDate: review.newEndDate })
          .where(eq(employees.id, review.employeeId));
      }
      // "End" stays a decision: HR runs the offboarding, with its dates and checklist.
    });

    await this.audit.logAction({
      action: 'update',
      entity: 'probation_review',
      entityId: id,
      userId: user.id,
      details: `Probation decision: ${status}`,
      changes: { employeeId: review.employeeId, status },
    });
    await this.cache.bumpCompanyVersion(user.companyId);
    return { id, status };
  }

  /** Newest recommendation per person. */
  async latestFor(employeeIds: string[]) {
    if (!employeeIds.length) return new Map();
    const rows = await this.db
      .select({
        employeeId: probationReviews.employeeId,
        status: probationReviews.status,
        recommendation: probationReviews.recommendation,
        decisionNote: probationReviews.decisionNote,
      })
      .from(probationReviews)
      .where(inArray(probationReviews.employeeId, employeeIds))
      .orderBy(desc(probationReviews.recommendedAt))
      .execute();
    const latest = new Map<string, (typeof rows)[number]>();
    for (const row of rows) {
      if (!latest.has(row.employeeId)) latest.set(row.employeeId, row);
    }
    return latest;
  }
}
