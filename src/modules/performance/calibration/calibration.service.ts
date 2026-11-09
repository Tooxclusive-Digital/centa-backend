import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, inArray } from 'drizzle-orm';

import { CacheService } from 'src/common/cache/cache.service';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  departments,
  employees,
  performanceCycles,
  users,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import { assessmentConclusions } from '../assessments/schema/performance-assessment-conclusions.schema';
import { performanceAssessments } from '../assessments/schema/performance-assessments.schema';

const BANDS = [
  { label: 'Under 60', min: 0, max: 59 },
  { label: '60–69', min: 60, max: 69 },
  { label: '70–79', min: 70, max: 79 },
  { label: '80–89', min: 80, max: 89 },
  { label: '90–100', min: 90, max: 100 },
];

/**
 * Comparing finished reviews across teams, so one manager's 80 means the same
 * as another's. For HR, and for managers of managers over their own line.
 */
@Injectable()
export class CalibrationService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly cache: CacheService,
    private readonly audit: AuditService,
  ) {}

  /** null = whole company; otherwise the people this user may calibrate. */
  private async reach(user: User): Promise<Set<string> | null> {
    if (this.scope.seesEveryone(user, 'performance')) return null;
    const me = await this.scope.employeeIdOf(user);
    if (!me)
      throw new ForbiddenException('Calibration is for senior managers.');
    const below = await this.scope.below(user.companyId, me);
    const lines = await this.scope.allLines(user.companyId);
    const managesManagers = lines.some(
      (line) => line.managerId && below.has(line.managerId),
    );
    if (!managesManagers) {
      throw new ForbiddenException('Calibration is for senior managers.');
    }
    return below;
  }

  /** Whether to offer the page to this person at all. */
  async canCalibrate(user: User) {
    try {
      await this.reach(user);
      return true;
    } catch {
      return false;
    }
  }

  async overview(user: User, cycleId?: string) {
    const reach = await this.reach(user);
    const cycles = await this.db
      .select({
        id: performanceCycles.id,
        name: performanceCycles.name,
        startDate: performanceCycles.startDate,
        endDate: performanceCycles.endDate,
      })
      .from(performanceCycles)
      .where(eq(performanceCycles.companyId, user.companyId))
      .orderBy(desc(performanceCycles.startDate))
      .limit(12)
      .execute();

    const today = new Date().toISOString().slice(0, 10);
    const selected =
      cycleId ??
      cycles.find((c) => c.startDate <= today && c.endDate >= today)?.id ??
      cycles[0]?.id ??
      null;
    const empty = {
      cycleId: selected,
      cycles,
      rows: [],
      distribution: BANDS.map((band) => ({ label: band.label, count: 0 })),
      byReviewer: [],
    };
    if (!selected) return empty;
    if (reach && reach.size === 0) return empty;

    const rows = await this.db
      .select({
        assessmentId: performanceAssessments.id,
        revieweeId: performanceAssessments.revieweeId,
        reviewerId: performanceAssessments.reviewerId,
        firstName: employees.firstName,
        lastName: employees.lastName,
        department: departments.name,
        reviewerFirst: users.firstName,
        reviewerLast: users.lastName,
        finalScore: assessmentConclusions.finalScore,
        suggestedScore: assessmentConclusions.suggestedScore,
        calibratedFrom: assessmentConclusions.calibratedFrom,
        calibrationReason: assessmentConclusions.calibrationReason,
        recommendation: assessmentConclusions.promotionRecommendation,
      })
      .from(performanceAssessments)
      .innerJoin(
        assessmentConclusions,
        eq(assessmentConclusions.assessmentId, performanceAssessments.id),
      )
      .innerJoin(employees, eq(employees.id, performanceAssessments.revieweeId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(users, eq(users.id, performanceAssessments.reviewerId))
      .where(
        and(
          eq(performanceAssessments.companyId, user.companyId),
          eq(performanceAssessments.cycleId, selected),
          eq(performanceAssessments.type, 'manager'),
          eq(performanceAssessments.status, 'submitted'),
          reach
            ? inArray(performanceAssessments.revieweeId, [...reach])
            : undefined,
        ),
      )
      .orderBy(desc(assessmentConclusions.finalScore))
      .execute();

    const shaped = rows
      .filter((row) => row.finalScore !== null)
      .map((row) => ({
        assessmentId: row.assessmentId,
        employeeId: row.revieweeId,
        name: `${row.firstName} ${row.lastName}`.trim(),
        department: row.department ?? null,
        reviewer: `${row.reviewerFirst ?? ''} ${row.reviewerLast ?? ''}`.trim(),
        reviewerId: row.reviewerId,
        score: row.finalScore as number,
        originalScore: row.calibratedFrom,
        reason: row.calibrationReason,
        recommendation: row.recommendation,
      }));

    const reviewers = new Map<string, { label: string; scores: number[] }>();
    for (const row of shaped) {
      const entry = reviewers.get(row.reviewerId) ?? {
        label: row.reviewer || 'Unknown',
        scores: [],
      };
      entry.scores.push(row.score);
      reviewers.set(row.reviewerId, entry);
    }

    return {
      cycleId: selected,
      cycles,
      rows: shaped,
      distribution: BANDS.map((band) => ({
        label: band.label,
        count: shaped.filter((r) => r.score >= band.min && r.score <= band.max)
          .length,
      })),
      byReviewer: [...reviewers.values()].map(({ label, scores }) => ({
        label,
        count: scores.length,
        value: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      })),
    };
  }

  /** Changes the score everyone sees, and keeps the reviewer's original. */
  async adjust(
    user: User,
    assessmentId: string,
    score: number | null,
    reason: string | undefined,
  ) {
    const reach = await this.reach(user);
    const [row] = await this.db
      .select({
        revieweeId: performanceAssessments.revieweeId,
        status: performanceAssessments.status,
        type: performanceAssessments.type,
        finalScore: assessmentConclusions.finalScore,
        calibratedFrom: assessmentConclusions.calibratedFrom,
      })
      .from(performanceAssessments)
      .innerJoin(
        assessmentConclusions,
        eq(assessmentConclusions.assessmentId, performanceAssessments.id),
      )
      .where(
        and(
          eq(performanceAssessments.id, assessmentId),
          eq(performanceAssessments.companyId, user.companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!row) throw new NotFoundException('Review not found.');
    if (row.status !== 'submitted' || row.type !== 'manager') {
      throw new BadRequestException(
        'Only finished manager reviews can change.',
      );
    }
    if (reach && !reach.has(row.revieweeId)) {
      throw new ForbiddenException('That person isn’t in your line.');
    }
    if ((await this.scope.employeeIdOf(user)) === row.revieweeId) {
      throw new ForbiddenException('You can’t change your own score.');
    }

    if (score === null) {
      if (row.calibratedFrom === null) return { assessmentId };
      await this.db
        .update(assessmentConclusions)
        .set({
          finalScore: row.calibratedFrom,
          calibratedFrom: null,
          calibratedBy: null,
          calibratedAt: null,
          calibrationReason: null,
        })
        .where(eq(assessmentConclusions.assessmentId, assessmentId))
        .execute();
    } else {
      if (!reason?.trim()) {
        throw new BadRequestException('Say why the score is changing.');
      }
      await this.db
        .update(assessmentConclusions)
        .set({
          finalScore: score,
          calibratedFrom: row.calibratedFrom ?? row.finalScore,
          calibratedBy: user.id,
          calibratedAt: new Date(),
          calibrationReason: reason.trim(),
        })
        .where(eq(assessmentConclusions.assessmentId, assessmentId))
        .execute();
    }

    await this.audit.logAction({
      action: 'update',
      entity: 'performance_calibration',
      entityId: assessmentId,
      userId: user.id,
      details:
        score === null
          ? 'Removed a calibration'
          : `Calibrated a score to ${score}`,
      changes: { from: row.finalScore, to: score, reason },
    });
    await this.cache.bumpCompanyVersion(user.companyId);
    return { assessmentId };
  }
}
