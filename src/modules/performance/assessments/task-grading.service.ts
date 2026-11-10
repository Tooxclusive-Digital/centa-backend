import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';

import type { User } from 'src/common/types/user.type';
import { CompanySettingsService } from 'src/company-settings/company-settings.service';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { groups } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';

import { performanceGoalUpdates } from '../goals/schema/performance-goal-updates.schema';
import { performanceGoals } from '../goals/schema/performance-goals.schema';
import { AssessmentsService } from './assessments.service';
import { performanceAssessments } from './schema/performance-assessments.schema';
import {
  performanceSharedTaskResults,
  performanceTaskRatings,
} from './schema/performance-task-ratings.schema';
import { readTeamWeight, suggestedScore, taskScore } from './task-grading';
import { anyOf } from 'src/common/sql-any-of';

type Assessment = {
  id: string;
  companyId: string;
  reviewerId: string;
  revieweeId: string;
  cycleId: string;
  type: string;
  status: string | null;
};

/**
 * Task ratings in a manager review, and the score they suggest. Only manager
 * reviews are graded this way; self and peer reviews stay as they are.
 */
@Injectable()
export class TaskGradingService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly assessments: AssessmentsService,
    private readonly companySettings: CompanySettingsService,
    private readonly audit: AuditService,
  ) {}

  private async load(assessmentId: string, companyId: string) {
    const [row] = await this.db
      .select({
        id: performanceAssessments.id,
        companyId: performanceAssessments.companyId,
        reviewerId: performanceAssessments.reviewerId,
        revieweeId: performanceAssessments.revieweeId,
        cycleId: performanceAssessments.cycleId,
        type: performanceAssessments.type,
        status: performanceAssessments.status,
      })
      .from(performanceAssessments)
      .where(
        and(
          eq(performanceAssessments.id, assessmentId),
          eq(performanceAssessments.companyId, companyId),
        ),
      )
      .limit(1)
      .execute();
    if (!row) throw new NotFoundException('Assessment not found');
    return row as Assessment;
  }

  private async teamWeight(companyId: string) {
    const map = await this.companySettings.fetchSettings(companyId, [
      'performance.team_result_weight',
    ]);
    return readTeamWeight(map['performance.team_result_weight']);
  }

  /** The same tasks the review's Tasks tab shows, with their ratings. */
  private async tasksFor(assessment: Assessment) {
    const goals = await this.db
      .select({
        id: performanceGoals.id,
        title: performanceGoals.title,
        dueDate: performanceGoals.dueDate,
        weight: performanceGoals.weight,
        status: performanceGoals.status,
        sharedTaskId: performanceGoals.sharedTaskId,
        teamName: groups.name,
      })
      .from(performanceGoals)
      .leftJoin(groups, eq(groups.id, performanceGoals.employeeGroupId))
      .where(
        and(
          eq(performanceGoals.employeeId, assessment.revieweeId),
          eq(performanceGoals.cycleId, assessment.cycleId),
          inArray(performanceGoals.status, ['active', 'completed']),
        ),
      )
      .orderBy(desc(performanceGoals.assignedAt))
      .execute();
    if (!goals.length) return [];

    const goalIds = goals.map((goal) => goal.id);
    const sharedIds = [
      ...new Set(goals.map((goal) => goal.sharedTaskId).filter(Boolean)),
    ] as string[];

    const [ratings, progress, results, members] = await Promise.all([
      this.db
        .select({
          goalId: performanceTaskRatings.goalId,
          rating: performanceTaskRatings.rating,
          comment: performanceTaskRatings.comment,
        })
        .from(performanceTaskRatings)
        .where(eq(performanceTaskRatings.assessmentId, assessment.id))
        .execute(),
      this.db
        .selectDistinctOn([performanceGoalUpdates.goalId], {
          goalId: performanceGoalUpdates.goalId,
          progress: performanceGoalUpdates.progress,
        })
        .from(performanceGoalUpdates)
        .where(anyOf(performanceGoalUpdates.goalId, goalIds))
        .orderBy(
          performanceGoalUpdates.goalId,
          desc(performanceGoalUpdates.createdAt),
        )
        .execute(),
      sharedIds.length
        ? this.db
            .select({
              sharedTaskId: performanceSharedTaskResults.sharedTaskId,
              rating: performanceSharedTaskResults.rating,
              comment: performanceSharedTaskResults.comment,
            })
            .from(performanceSharedTaskResults)
            .where(
              and(
                inArray(performanceSharedTaskResults.sharedTaskId, sharedIds),
                eq(
                  performanceSharedTaskResults.companyId,
                  assessment.companyId,
                ),
              ),
            )
            .execute()
        : Promise.resolve([]),
      sharedIds.length
        ? this.db
            .select({
              sharedTaskId: performanceGoals.sharedTaskId,
              count: sql<number>`COUNT(*)::int`,
            })
            .from(performanceGoals)
            .where(
              and(
                inArray(performanceGoals.sharedTaskId, sharedIds),
                eq(performanceGoals.isArchived, false),
              ),
            )
            .groupBy(performanceGoals.sharedTaskId)
            .execute()
        : Promise.resolve([]),
    ]);

    const ratingByGoal = new Map(ratings.map((row) => [row.goalId, row]));
    const progressByGoal = new Map(
      progress.map((row) => [row.goalId, row.progress]),
    );
    const resultByTask = new Map(results.map((row) => [row.sharedTaskId, row]));
    const memberCount = new Map(
      members.map((row) => [row.sharedTaskId, row.count]),
    );

    return goals.map((goal) => {
      const own = ratingByGoal.get(goal.id);
      const team = goal.sharedTaskId
        ? resultByTask.get(goal.sharedTaskId)
        : undefined;
      return {
        goalId: goal.id,
        title: goal.title,
        dueDate: goal.dueDate,
        weight: goal.weight,
        status: goal.status,
        progress: progressByGoal.get(goal.id) ?? 0,
        isShared: Boolean(goal.sharedTaskId),
        sharedTaskId: goal.sharedTaskId,
        teamName: goal.teamName,
        memberCount: goal.sharedTaskId
          ? (memberCount.get(goal.sharedTaskId) ?? 1)
          : 1,
        rating: own?.rating ?? null,
        comment: own?.comment ?? null,
        teamRating: team?.rating ?? null,
        teamComment: team?.comment ?? null,
      };
    });
  }

  async grading(assessmentId: string, user: User) {
    await this.assessments.assertCanRead(assessmentId, user);
    const assessment = await this.load(assessmentId, user.companyId);
    const enabled = assessment.type === 'manager';
    const teamWeight = await this.teamWeight(user.companyId);
    const tasks = enabled ? await this.tasksFor(assessment) : [];

    return {
      enabled,
      editable:
        enabled &&
        assessment.reviewerId === user.id &&
        assessment.status !== 'submitted',
      teamWeight,
      tasks: tasks.map((task) => ({
        ...task,
        score: taskScore(task, teamWeight),
      })),
      suggestedScore: suggestedScore(tasks, teamWeight),
      ratedCount: tasks.filter((task) => taskScore(task, teamWeight) !== null)
        .length,
      totalCount: tasks.length,
    };
  }

  /** The score the ratings point to now, or null if none apply. */
  async suggestedFor(assessmentId: string, companyId: string) {
    const assessment = await this.load(assessmentId, companyId);
    if (assessment.type !== 'manager') return null;
    const [tasks, teamWeight] = await Promise.all([
      this.tasksFor(assessment),
      this.teamWeight(companyId),
    ]);
    return suggestedScore(tasks, teamWeight);
  }

  private async writable(assessmentId: string, user: User) {
    const assessment = await this.load(assessmentId, user.companyId);
    if (assessment.type !== 'manager') {
      throw new BadRequestException('Only manager reviews rate tasks.');
    }
    if (assessment.reviewerId !== user.id) {
      throw new ForbiddenException('Only the reviewer can rate tasks.');
    }
    if (assessment.status === 'submitted') {
      throw new BadRequestException('This review is complete.');
    }
    return assessment;
  }

  async rateTask(
    assessmentId: string,
    goalId: string,
    rating: number,
    comment: string | undefined,
    user: User,
  ) {
    const assessment = await this.writable(assessmentId, user);
    const tasks = await this.tasksFor(assessment);
    if (!tasks.some((task) => task.goalId === goalId)) {
      throw new NotFoundException('That task isn’t part of this review.');
    }

    const now = new Date();
    await this.db
      .insert(performanceTaskRatings)
      .values({
        companyId: user.companyId,
        assessmentId,
        goalId,
        rating,
        comment: comment?.trim() || null,
        ratedBy: user.id,
      })
      .onConflictDoUpdate({
        target: [
          performanceTaskRatings.assessmentId,
          performanceTaskRatings.goalId,
        ],
        set: {
          rating,
          ...(comment !== undefined ? { comment: comment.trim() || null } : {}),
          ratedBy: user.id,
          updatedAt: now,
        },
      })
      .execute();

    await this.audit.logAction({
      action: 'update',
      entity: 'performance_task_rating',
      entityId: goalId,
      userId: user.id,
      details: `Rated a task ${rating}/5 in a review`,
      changes: { assessmentId, rating },
    });
    return this.grading(assessmentId, user);
  }

  async rateTeamResult(
    assessmentId: string,
    sharedTaskId: string,
    rating: number,
    comment: string | undefined,
    user: User,
  ) {
    const assessment = await this.writable(assessmentId, user);
    const tasks = await this.tasksFor(assessment);
    if (!tasks.some((task) => task.sharedTaskId === sharedTaskId)) {
      throw new NotFoundException('That team task isn’t part of this review.');
    }

    await this.db
      .insert(performanceSharedTaskResults)
      .values({
        sharedTaskId,
        companyId: user.companyId,
        rating,
        comment: comment?.trim() || null,
        ratedBy: user.id,
      })
      .onConflictDoUpdate({
        target: performanceSharedTaskResults.sharedTaskId,
        set: {
          rating,
          ...(comment !== undefined ? { comment: comment.trim() || null } : {}),
          ratedBy: user.id,
          updatedAt: new Date(),
        },
      })
      .execute();

    await this.audit.logAction({
      action: 'update',
      entity: 'performance_shared_task_result',
      entityId: sharedTaskId,
      userId: user.id,
      details: `Rated a team task's result ${rating}/5`,
      changes: { assessmentId, rating },
    });
    return this.grading(assessmentId, user);
  }
}
