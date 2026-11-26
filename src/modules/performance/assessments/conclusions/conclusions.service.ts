import {
  Injectable,
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Inject } from '@nestjs/common';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { and, eq } from 'drizzle-orm';
import { CreateConclusionDto } from './dto/create-conclusion.dto';
import { UpdateConclusionDto } from './dto/update-conclusion.dto';
import { assessmentConclusions } from '../schema/performance-assessment-conclusions.schema';
import { performanceAssessments } from '../schema/performance-assessments.schema';
import {
  companyRoles,
  employees,
  performanceReviewTemplates,
  users,
} from 'src/drizzle/schema';
import { CacheService } from 'src/common/cache/cache.service';
import type { User } from 'src/common/types/user.type';
import { TaskGradingService } from '../task-grading.service';
import {
  requiredQuestionsMessage,
  unansweredRequiredQuestions,
} from '../required-questions';

// `approved` now means completed. `pending_hr` and `needs_changes` only exist on
// reviews from before the HR step was dropped; they can still be completed.
type ReviewStatus = 'draft' | 'pending_hr' | 'needs_changes' | 'approved';

const hasText = (html?: string | null) =>
  Boolean(
    html
      ?.replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .trim(),
  );

@Injectable()
export class AssessmentConclusionsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly cache: CacheService,
    private readonly grading: TaskGradingService,
  ) {}

  private async invalidate(companyId: string) {
    await this.cache.bumpCompanyVersion(companyId);
  }

  async createConclusion(
    assessmentId: string,
    dto: CreateConclusionDto,
    user: User,
  ) {
    const authorId = user.id;
    const assessment = await this.getAssessmentOrThrow(
      assessmentId,
      user.companyId,
    );

    const isReviewer = assessment.reviewerId === authorId;
    const isHR = await this.isHR(authorId);

    if (!isReviewer && !isHR) {
      throw new ForbiddenException('Not authorized to submit this conclusion');
    }

    const [existing] = await this.db
      .select({ assessmentId: assessmentConclusions.assessmentId })
      .from(assessmentConclusions)
      .where(eq(assessmentConclusions.assessmentId, assessmentId))
      .limit(1);

    if (existing) throw new BadRequestException('Conclusion already exists');

    const now = new Date();

    const [created] = await this.db
      .insert(assessmentConclusions)
      .values({
        assessmentId,
        ...dto,
        ...(await this.scoreFields(assessment.id, user.companyId, dto)),
        reviewStatus: 'draft' as ReviewStatus,
        createdAt: now,
        updatedAt: now,
      } as any)
      .returning();

    await this.invalidate(assessment.companyId);
    return created;
  }

  /** A draft can hold any score; a reason is only demanded on completing. */
  private async scoreFields(
    assessmentId: string,
    companyId: string,
    dto: { finalScore?: number; scoreAdjustmentReason?: string },
  ) {
    const suggestedScore = await this.grading.suggestedFor(
      assessmentId,
      companyId,
    );
    // A score that matches again needs no explanation.
    const matches =
      suggestedScore !== null && dto.finalScore === suggestedScore;
    return {
      suggestedScore,
      ...(matches ? { scoreAdjustmentReason: null } : {}),
    };
  }

  /** Only the reviewer edits until it's complete. */
  async updateConclusion(
    assessmentId: string,
    dto: UpdateConclusionDto,
    user: User,
  ) {
    const assessment = await this.getAssessmentOrThrow(
      assessmentId,
      user.companyId,
    );
    const conclusion = await this.getConclusionOrThrow(assessmentId);
    await this.assertCanWrite(assessment, conclusion, user);

    const [updated] = await this.db
      .update(assessmentConclusions)
      .set({
        ...dto,
        ...(await this.scoreFields(assessment.id, user.companyId, dto)),
        updatedAt: new Date(),
      })
      .where(eq(assessmentConclusions.assessmentId, assessmentId))
      .returning();

    await this.invalidate(assessment.companyId);
    return updated;
  }

  /** Locks the conclusion and marks the review submitted. */
  async completeReview(assessmentId: string, user: User) {
    const assessment = await this.getAssessmentOrThrow(
      assessmentId,
      user.companyId,
    );
    const conclusion = await this.getConclusionOrThrow(assessmentId);
    await this.assertCanWrite(assessment, conclusion, user);

    if (
      !hasText(conclusion.summary) ||
      !hasText(conclusion.strengths) ||
      !hasText(conclusion.areasForImprovement)
    ) {
      throw new BadRequestException(
        'Add a summary, strengths and areas for improvement first.',
      );
    }

    const missing = await unansweredRequiredQuestions(
      this.db,
      assessmentId,
      assessment.templateId,
    );
    if (missing.length) {
      throw new BadRequestException(requiredQuestionsMessage(missing));
    }

    // The ratings can have moved since the draft, so check against them now.
    const suggested = await this.grading.suggestedFor(
      assessmentId,
      user.companyId,
    );
    const finalScore = conclusion.finalScore ?? suggested;
    if (
      suggested !== null &&
      finalScore !== suggested &&
      !hasText(conclusion.scoreAdjustmentReason)
    ) {
      throw new BadRequestException(
        `The ratings suggest ${suggested}. Use that, or say why your score is different.`,
      );
    }

    const now = new Date();
    const [completed] = await this.db
      .update(assessmentConclusions)
      .set({
        finalScore,
        suggestedScore: suggested,
        reviewStatus: 'approved' as ReviewStatus,
        // Who completed it, and when. The column names predate dropping HR approval.
        hrApprovedAt: now,
        hrApprovedBy: user.id,
        updatedAt: now,
      } as any)
      .where(eq(assessmentConclusions.assessmentId, assessmentId))
      .returning();

    await this.db
      .update(performanceAssessments)
      .set({ status: 'submitted', submittedAt: now })
      .where(eq(performanceAssessments.id, assessmentId));

    await this.invalidate(assessment.companyId);
    return completed;
  }

  /**
   * The employee and the reviewer each sign the final report, when its
   * template has Require Signature on. Signing waits until the review is
   * complete, and each person signs once.
   */
  async sign(assessmentId: string, user: User) {
    const assessment = await this.getAssessmentOrThrow(
      assessmentId,
      user.companyId,
    );
    const conclusion = await this.getConclusionOrThrow(assessmentId);
    if (!(await this.requiresSignature(assessment.templateId))) {
      throw new BadRequestException('This review doesn’t need signing.');
    }
    if (conclusion.reviewStatus !== 'approved') {
      throw new BadRequestException(
        'You can sign once the review is complete.',
      );
    }

    const [me] = await this.db
      .select({ id: employees.id })
      .from(employees)
      .where(
        and(
          eq(employees.userId, user.id),
          eq(employees.companyId, user.companyId),
        ),
      )
      .limit(1);
    const isReviewer = assessment.reviewerId === user.id;
    const isEmployee = Boolean(me && me.id === assessment.revieweeId);
    if (!isReviewer && !isEmployee) {
      throw new ForbiddenException(
        'Only the employee and their reviewer sign this review.',
      );
    }

    const now = new Date();
    const changes: Record<string, unknown> = {};
    if (isEmployee && !conclusion.employeeSignedAt) {
      changes.employeeSignedAt = now;
      changes.employeeSignedBy = user.id;
    }
    if (isReviewer && !conclusion.reviewerSignedAt) {
      changes.reviewerSignedAt = now;
      changes.reviewerSignedBy = user.id;
    }
    if (!Object.keys(changes).length) {
      throw new BadRequestException('You’ve already signed this review.');
    }

    const [signed] = await this.db
      .update(assessmentConclusions)
      .set({ ...changes, updatedAt: now } as any)
      .where(eq(assessmentConclusions.assessmentId, assessmentId))
      .returning();

    await this.invalidate(assessment.companyId);
    return { ...signed, requireSignature: true };
  }

  private async requiresSignature(templateId: string | null | undefined) {
    if (!templateId) return false;
    const [template] = await this.db
      .select({ requireSignature: performanceReviewTemplates.requireSignature })
      .from(performanceReviewTemplates)
      .where(eq(performanceReviewTemplates.id, templateId))
      .limit(1);
    return Boolean(template?.requireSignature);
  }

  /**
   * The reviewer can write until the review is complete. HR can only finish
   * reviews that were left waiting for them under the old HR step.
   */
  private async assertCanWrite(
    assessment: { reviewerId: string },
    conclusion: { reviewStatus: ReviewStatus },
    user: User,
  ) {
    if (conclusion.reviewStatus === 'approved') {
      throw new BadRequestException(
        'This review is complete and can no longer be edited.',
      );
    }
    if (assessment.reviewerId === user.id) return;
    if (
      conclusion.reviewStatus === 'pending_hr' &&
      (await this.isHR(user.id))
    ) {
      return;
    }
    throw new ForbiddenException('Only the reviewer can edit this review.');
  }

  /** Cached + versioned fetch. */
  async getConclusionByAssessment(assessmentId: string, companyId: string) {
    const assessment = await this.getAssessmentOrThrow(assessmentId, companyId);

    return this.cache.getOrSetVersioned(
      assessment.companyId,
      ['assessments', 'conclusion', assessmentId],
      async () => {
        const [conclusion] = await this.db
          .select()
          .from(assessmentConclusions)
          .where(eq(assessmentConclusions.assessmentId, assessmentId))
          .limit(1);

        if (!conclusion) throw new NotFoundException('Conclusion not found');
        // Tells the report whether it needs signing.
        return {
          ...conclusion,
          requireSignature: await this.requiresSignature(assessment.templateId),
        };
      },
    );
  }

  // ------------------------
  // Internals
  // ------------------------

  private async getAssessmentOrThrow(assessmentId: string, companyId: string) {
    const [assessment] = await this.db
      .select()
      .from(performanceAssessments)
      .where(
        and(
          eq(performanceAssessments.id, assessmentId),
          eq(performanceAssessments.companyId, companyId),
        ),
      )
      .limit(1);

    if (!assessment) throw new NotFoundException('Assessment not found');
    return assessment as any;
  }

  private async getConclusionOrThrow(assessmentId: string) {
    const [conclusion] = await this.db
      .select()
      .from(assessmentConclusions)
      .where(eq(assessmentConclusions.assessmentId, assessmentId))
      .limit(1);

    if (!conclusion) throw new NotFoundException('Conclusion not found');
    return conclusion as any;
  }

  private async isHR(userId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ roleName: companyRoles.name })
      .from(users)
      .leftJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .where(eq(users.id, userId))
      .limit(1);

    const role = row?.roleName ?? '';
    return role === 'hr_manager' || role === 'admin' || role === 'super_admin';
  }
}
