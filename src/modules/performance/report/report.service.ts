import { Inject, Injectable } from '@nestjs/common';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { eq, and, sql, isNotNull, gte, lte, inArray, desc } from 'drizzle-orm';

import {
  departments,
  employees,
  jobRoles,
  performanceCycles,
  performanceGoals,
  users,
} from 'src/drizzle/schema';

import type { User } from 'src/common/types/user.type';

import { GetGoalReportDto } from './dto/get-goal-report.dto';
import { GetFeedbackReportDto } from './dto/get-feedback-report.dto';
import { GetAssessmentReportDto } from './dto/get-assessment-report.dto';
import { GetTopEmployeesDto } from './dto/get-top-employees.dto';

import { performanceFeedback } from '../feedback/schema/performance-feedback.schema';
import { feedbackResponses } from '../feedback/schema/performance-feedback-responses.schema';
import { feedbackQuestions } from '../feedback/schema/performance-feedback-questions.schema';

import { performanceAssessments } from '../assessments/schema/performance-assessments.schema';
import { assessmentConclusions } from '../assessments/schema/performance-assessment-conclusions.schema';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { GetAppraisalReportDto } from './dto/get-appraisal-report.dto';
import { assessmentResponses } from '../assessments/schema/performance-assessment-responses.schema';
import { performanceReviewQuestions } from '../templates/schema/performance-review-questions.schema';
import { performanceCompetencies } from '../templates/schema/performance-competencies.schema';
import { competencyLevels } from '../templates/schema/performance-competency-levels.schema';
import { competencyHeatmap } from './competency-heatmap';

const plainText = (html: string | null | undefined) =>
  html
    ? html
        .replace(/<[^>]*>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/\s+/g, ' ')
        .trim() || null
    : null;

@Injectable()
export class ReportService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
  ) {}

  // The screens and every CSV/PDF read these, so all are limited to your line.

  async getGoalReport(user: User, filters?: GetGoalReportDto) {
    const rows = await this.goalReportRows(user, filters);
    return this.scope.filter(user, 'performance', rows, (r) => r.employeeId);
  }

  async getFeedbackReport(
    user: User,
    filters: GetFeedbackReportDto,
    period?: { from: Date; to: Date },
  ) {
    const rows = await this.feedbackReportRows(user, filters, period);
    return this.scope.filter(user, 'performance', rows, (r) => r.recipientId);
  }

  async getAssessmentReportSummary(
    user: User,
    filters?: GetAssessmentReportDto,
  ) {
    const rows = await this.assessmentReportRows(user, filters);
    return this.scope.filter(user, 'performance', rows, (r) => r.employeeId);
  }

  /**
   * Appraisal Summary: each completed manager review in a cycle, with its
   * score, promotion recommendation and summary. The active cycle by default.
   */
  async getAppraisalReport(user: User, filters?: GetAppraisalReportDto) {
    const cycleId = await this.cycleOrActive(user.companyId, filters?.cycleId);
    if (!cycleId) return [];

    const rows = await this.db
      .select({
        id: performanceAssessments.id,
        employeeId: performanceAssessments.revieweeId,
        employeeName: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
        departmentName: departments.name,
        jobRoleName: jobRoles.title,
        appraisalScore: assessmentConclusions.finalScore,
        promotionRecommendation: assessmentConclusions.promotionRecommendation,
        submittedAt: performanceAssessments.submittedAt,
        summary: assessmentConclusions.summary,
      })
      .from(performanceAssessments)
      .innerJoin(
        assessmentConclusions,
        eq(assessmentConclusions.assessmentId, performanceAssessments.id),
      )
      .leftJoin(employees, eq(employees.id, performanceAssessments.revieweeId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .where(
        and(
          eq(performanceAssessments.companyId, user.companyId),
          eq(performanceAssessments.cycleId, cycleId),
          eq(performanceAssessments.type, 'manager'),
          eq(performanceAssessments.status, 'submitted'),
          filters?.employeeId
            ? eq(performanceAssessments.revieweeId, filters.employeeId)
            : undefined,
          filters?.departmentId
            ? eq(employees.departmentId, filters.departmentId)
            : undefined,
          filters?.minimumScore !== undefined
            ? gte(assessmentConclusions.finalScore, filters.minimumScore)
            : undefined,
        ),
      )
      .orderBy(desc(performanceAssessments.submittedAt))
      .execute();

    const report = rows.map(({ summary, ...row }) => ({
      ...row,
      appraisalNote: plainText(summary),
    }));
    return this.scope.filter(user, 'performance', report, (r) => r.employeeId);
  }

  /**
   * Competency Heatmap: from completed reviews in a cycle, how many people
   * sit at each level of each competency, from their rating answers.
   */
  async getCompetencyHeatmap(user: User, cycleIdFilter?: string) {
    const cycleId = await this.cycleOrActive(user.companyId, cycleIdFilter);
    if (!cycleId) return {};

    const answers = await this.db
      .select({
        employeeId: performanceAssessments.revieweeId,
        competency: performanceCompetencies.name,
        response: assessmentResponses.response,
      })
      .from(assessmentResponses)
      .innerJoin(
        performanceAssessments,
        eq(performanceAssessments.id, assessmentResponses.assessmentId),
      )
      .innerJoin(
        performanceReviewQuestions,
        eq(performanceReviewQuestions.id, assessmentResponses.questionId),
      )
      .innerJoin(
        performanceCompetencies,
        eq(performanceCompetencies.id, performanceReviewQuestions.competencyId),
      )
      .where(
        and(
          eq(performanceAssessments.companyId, user.companyId),
          eq(performanceAssessments.cycleId, cycleId),
          eq(performanceAssessments.status, 'submitted'),
          eq(performanceReviewQuestions.type, 'rating'),
        ),
      )
      .execute();

    const visible = await this.scope.filter(
      user,
      'performance',
      answers,
      (a) => a.employeeId,
    );
    const levels = await this.db
      .select({ name: competencyLevels.name, weight: competencyLevels.weight })
      .from(competencyLevels)
      .execute();

    return competencyHeatmap(
      visible.map((a) => ({
        employeeId: a.employeeId,
        competency: a.competency,
        rating: Number(a.response),
      })),
      new Map(levels.map((l) => [l.weight, l.name])),
    );
  }

  /** The cycle asked for, or the company's active one. */
  private async cycleOrActive(companyId: string, cycleId?: string) {
    if (cycleId) return cycleId;
    const [active] = await this.db
      .select({ id: performanceCycles.id })
      .from(performanceCycles)
      .where(
        and(
          eq(performanceCycles.companyId, companyId),
          eq(performanceCycles.status, 'active'),
        ),
      )
      .orderBy(desc(performanceCycles.startDate))
      .limit(1)
      .execute();
    return active?.id ?? null;
  }

  async getTopEmployees(user: User, filter: GetTopEmployeesDto) {
    const rows = await this.topEmployeeRows(user, filter);
    return this.scope.filter(user, 'performance', rows, (r) => r.employeeId);
  }

  /**
   * Filters for reports & dashboards
   * (Appraisal cycles removed – performance cycles are the single source now)
   */
  async reportFilters(companyId: string) {
    const cycles = await this.db
      .select({ id: performanceCycles.id, name: performanceCycles.name })
      .from(performanceCycles)
      .where(eq(performanceCycles.companyId, companyId))
      .orderBy(desc(performanceCycles.startDate))
      .execute();

    const employeesList = await this.db
      .select({
        id: employees.id,
        name: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
      })
      .from(employees)
      .where(eq(employees.companyId, companyId))
      .execute();

    const departmentsList = await this.db
      .select({ id: departments.id, name: departments.name })
      .from(departments)
      .where(eq(departments.companyId, companyId))
      .orderBy(departments.name)
      .execute();

    return { cycles, employeesList, departmentsList };
  }

  /**
   * Goals report (Performance cycle)
   */
  private async goalReportRows(user: User, filters?: GetGoalReportDto) {
    const { cycleId, employeeId, departmentId, status, minimumWeight } =
      filters || {};

    let targetCycleId = cycleId;

    // If no cycleId provided, find the active performance cycle
    if (!targetCycleId) {
      const [activeCycle] = await this.db
        .select({
          id: performanceCycles.id,
          name: performanceCycles.name,
          startDate: performanceCycles.startDate,
          endDate: performanceCycles.endDate,
        })
        .from(performanceCycles)
        .where(
          and(
            eq(performanceCycles.companyId, user.companyId),
            eq(performanceCycles.status, 'active'),
          ),
        )
        .orderBy(desc(performanceCycles.startDate))
        .limit(1)
        .execute();

      if (!activeCycle) return [];
      targetCycleId = activeCycle.id;
    }

    return this.db
      .select({
        goalId: performanceGoals.id,
        employeeId: employees.id,
        employeeName: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
        jobRoleName: jobRoles.title,
        departmentName: departments.name,
        title: performanceGoals.title,
        description: performanceGoals.description,
        type: performanceGoals.type,
        status: performanceGoals.status,
        weight: performanceGoals.weight,
        startDate: performanceGoals.startDate,
        dueDate: performanceGoals.dueDate,
      })
      .from(performanceGoals)
      .innerJoin(employees, eq(performanceGoals.employeeId, employees.id))
      .leftJoin(departments, eq(employees.departmentId, departments.id))
      .leftJoin(jobRoles, eq(employees.jobRoleId, jobRoles.id))
      .where(
        and(
          eq(performanceGoals.companyId, user.companyId),
          eq(performanceGoals.cycleId, targetCycleId),
          eq(performanceGoals.isArchived, false),
          employeeId ? eq(performanceGoals.employeeId, employeeId) : undefined,
          departmentId ? eq(employees.departmentId, departmentId) : undefined,
          status ? eq(performanceGoals.status, status) : undefined,
          minimumWeight !== undefined
            ? gte(performanceGoals.weight, minimumWeight)
            : undefined,
        ),
      )
      .execute();
  }

  /**
   * Feedback report (Peer / Manager / Self)
   */
  private async feedbackReportRows(
    user: User,
    filters: GetFeedbackReportDto,
    period?: { from: Date; to: Date },
  ) {
    const { type, employeeId } = filters;

    // Step 1: Fetch feedback entries
    const feedbackEntries = await this.db
      .select({
        feedbackId: performanceFeedback.id,
        recipientId: performanceFeedback.recipientId,
        isAnonymous: performanceFeedback.isAnonymous,
        submittedAt: performanceFeedback.submittedAt,
        senderId: performanceFeedback.senderId,
        employeeName: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
        senderName: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
      })
      .from(performanceFeedback)
      .leftJoin(employees, eq(performanceFeedback.recipientId, employees.id))
      .leftJoin(users, eq(performanceFeedback.senderId, users.id))
      .where(
        and(
          eq(performanceFeedback.companyId, user.companyId),
          eq(performanceFeedback.type, type),
          eq(performanceFeedback.isArchived, false),
          period ? gte(performanceFeedback.createdAt, period.from) : undefined,
          period ? lte(performanceFeedback.createdAt, period.to) : undefined,
          employeeId
            ? eq(performanceFeedback.recipientId, employeeId)
            : isNotNull(performanceFeedback.recipientId),
        ),
      )
      .execute();

    if (!feedbackEntries.length) return [];

    const feedbackIds = feedbackEntries.map((f) => f.feedbackId);

    // Step 2: Fetch associated responses WITH questions
    const responses = await this.db
      .select({
        feedbackId: feedbackResponses.feedbackId,
        questionText: feedbackQuestions.question,
        answer: feedbackResponses.answer,
        order: feedbackResponses.order,
      })
      .from(feedbackResponses)
      .innerJoin(
        feedbackQuestions,
        eq(feedbackQuestions.id, feedbackResponses.question),
      )
      .where(inArray(feedbackResponses.feedbackId, feedbackIds))
      .orderBy(feedbackResponses.feedbackId, feedbackResponses.order)
      .execute();

    // Step 3: Group responses
    const groupedResponses: Record<
      string,
      { questionText: string; answer: string; order: number }[]
    > = {};

    for (const r of responses) {
      if (!groupedResponses[r.feedbackId]) groupedResponses[r.feedbackId] = [];
      groupedResponses[r.feedbackId].push({
        questionText: r.questionText,
        answer: r.answer,
        order: r.order ?? 0,
      });
    }

    // Step 4: Merge into report
    return feedbackEntries.map((entry) => ({
      ...entry,
      senderName: entry.isAnonymous ? undefined : entry.senderName,
      responses: groupedResponses[entry.feedbackId] || [],
    }));
  }

  /**
   * Assessment report summary (Performance cycle)
   */
  private async assessmentReportRows(
    user: User,
    filters?: GetAssessmentReportDto,
  ) {
    const { cycleId, employeeId, reviewerId, departmentId, status } =
      filters || {};

    let targetCycleId = cycleId;

    // If no cycleId provided, find active performance cycle
    if (!targetCycleId) {
      const [activeCycle] = await this.db
        .select({
          id: performanceCycles.id,
          name: performanceCycles.name,
          startDate: performanceCycles.startDate,
          endDate: performanceCycles.endDate,
        })
        .from(performanceCycles)
        .where(
          and(
            eq(performanceCycles.companyId, user.companyId),
            eq(performanceCycles.status, 'active'),
          ),
        )
        .orderBy(desc(performanceCycles.startDate))
        .limit(1)
        .execute();

      if (!activeCycle) return [];
      targetCycleId = activeCycle.id;
    }

    return this.db
      .select({
        id: performanceAssessments.id,
        employeeId: performanceAssessments.revieweeId,
        type: performanceAssessments.type,
        status: performanceAssessments.status,
        submittedAt: performanceAssessments.submittedAt,
        createdAt: performanceAssessments.createdAt,
        reviewerId: performanceAssessments.reviewerId,
        revieweeName: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
        reviewerName: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
        departmentName: departments.name,
        finalScore: assessmentConclusions.finalScore,
        promotionRecommendation: assessmentConclusions.promotionRecommendation,
        potentialFlag: assessmentConclusions.potentialFlag,
      })
      .from(performanceAssessments)
      .leftJoin(employees, eq(employees.id, performanceAssessments.revieweeId))
      .leftJoin(users, eq(users.id, performanceAssessments.reviewerId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(
        assessmentConclusions,
        eq(assessmentConclusions.assessmentId, performanceAssessments.id),
      )
      .where(
        and(
          eq(performanceAssessments.companyId, user.companyId),
          eq(performanceAssessments.cycleId, targetCycleId),
          employeeId
            ? eq(performanceAssessments.revieweeId, employeeId)
            : undefined,
          reviewerId
            ? eq(performanceAssessments.reviewerId, reviewerId)
            : undefined,
          departmentId ? eq(employees.departmentId, departmentId) : undefined,
          status
            ? eq(
                performanceAssessments.status,
                status as 'not_started' | 'in_progress' | 'submitted',
              )
            : undefined,
        ),
      )
      .orderBy(desc(performanceAssessments.submittedAt))
      .execute();
  }

  /**
   * Top employees (Performance cycle only now)
   */
  private async topEmployeeRows(user: User, filter: GetTopEmployeesDto) {
    const { departmentId, jobRoleId } = filter;

    // Latest active performance cycle
    const [latestCycle] = await this.db
      .select({
        id: performanceCycles.id,
        name: performanceCycles.name,
        startDate: performanceCycles.startDate,
      })
      .from(performanceCycles)
      .where(
        and(
          eq(performanceCycles.companyId, user.companyId),
          eq(performanceCycles.status, 'active'),
        ),
      )
      .orderBy(desc(performanceCycles.startDate))
      .limit(1)
      .execute();

    if (!latestCycle) return [];

    const where = [
      eq(performanceAssessments.cycleId, latestCycle.id),
      isNotNull(assessmentConclusions.finalScore),
    ];

    if (departmentId) where.push(eq(employees.departmentId, departmentId));
    if (jobRoleId) where.push(eq(employees.jobRoleId, jobRoleId));

    const rows = await this.db
      .select({
        employeeId: employees.id,
        employeeName: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
        departmentName: departments.name,
        jobRoleName: jobRoles.title,
        finalScore: assessmentConclusions.finalScore,
        promotionRecommendation: assessmentConclusions.promotionRecommendation,
        potentialFlag: assessmentConclusions.potentialFlag,
      })
      .from(performanceAssessments)
      .innerJoin(employees, eq(performanceAssessments.revieweeId, employees.id))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(
        assessmentConclusions,
        eq(assessmentConclusions.assessmentId, performanceAssessments.id),
      )
      .where(and(...where))
      .orderBy(desc(assessmentConclusions.finalScore))
      .limit(10)
      .execute();

    // add a stable "source" for frontend badge
    return rows.map((r) => ({ ...r, source: 'performance' as const }));
  }

  /**
   * Performance Overview (NO appraisals)
   * Returns only performance-cycle-driven KPIs:
   * - performanceCycle (active)
   * - goalPerformance
   * - feedbackActivity
   * - assessmentActivity
   * - topEmployees (top five, highest score first)
   */
  /** `visible`: the employees to count (a manager's team), or null for everyone. */
  async getPerformanceOverview(user: User, visible: Set<string> | null = null) {
    const keep = <T>(rows: T[], id: (row: T) => string | null | undefined) =>
      visible ? rows.filter((row) => visible.has(id(row) ?? '')) : rows;
    // 1) Active performance cycle
    const [performanceCycle] = await this.db
      .select({
        id: performanceCycles.id,
        name: performanceCycles.name,
        startDate: performanceCycles.startDate,
        endDate: performanceCycles.endDate,
        status: performanceCycles.status,
      })
      .from(performanceCycles)
      .where(
        and(
          eq(performanceCycles.companyId, user.companyId),
          eq(performanceCycles.status, 'active'),
        ),
      )
      .orderBy(desc(performanceCycles.startDate))
      .limit(1)
      .execute();

    // If no active cycle, still return a safe object
    if (!performanceCycle) {
      return {
        performanceCycle: null,
        goalPerformance: { totalGoals: 0, completedGoals: 0, overdueGoals: 0 },
        feedbackActivity: {
          peerCount: 0,
          managerCount: 0,
          selfCount: 0,
          avgPerEmployee: 0,
          anonymityRate: 0,
        },
        assessmentActivity: {
          total: 0,
          submitted: 0,
          inProgress: 0,
          notStarted: 0,
          avgScore: 0,
          recommendationCounts: {},
        },
        topEmployees: [],
      };
    }

    // 2) Pull data in parallel
    const cyclePeriod = {
      from: new Date(performanceCycle.startDate),
      to: new Date(
        `${String(performanceCycle.endDate).slice(0, 10)}T23:59:59.999Z`,
      ),
    };

    const [
      allGoals,
      allPeerFeedback,
      allDownwardFeedback,
      allUpwardFeedback,
      allSelfFeedback,
      allTopEmployees,
    ] = await Promise.all([
      this.getGoalReport(user, { cycleId: performanceCycle.id }),
      this.getFeedbackReport(user, { type: 'peer' }, cyclePeriod),
      this.getFeedbackReport(
        user,
        { type: 'manager_to_employee' },
        cyclePeriod,
      ),
      this.getFeedbackReport(
        user,
        { type: 'employee_to_manager' },
        cyclePeriod,
      ),
      this.getFeedbackReport(user, { type: 'self' }, cyclePeriod),
      this.getTopEmployees(user, {
        cycleType: 'performance',
      }),
    ]);

    const goals = keep(allGoals, (g) => g.employeeId);
    const peerFeedback = keep(allPeerFeedback, (f) => f.recipientId);
    const downwardFeedback = keep(allDownwardFeedback, (f) => f.recipientId);
    const upwardFeedback = keep(allUpwardFeedback, (f) => f.recipientId);
    const selfFeedback = keep(allSelfFeedback, (f) => f.recipientId);
    const topEmployees = keep(allTopEmployees, (e) => e.employeeId);

    // 3) Goal KPIs
    const totalGoals = goals.length;
    const completedGoals = goals.filter((g) => g.status === 'completed').length;
    const overdueGoals = goals.filter(
      (g) => new Date(g.dueDate) < new Date() && g.status !== 'completed',
    ).length;

    // 4) Feedback KPIs ("manager" covers both directions)
    const mgrFeedback = [...downwardFeedback, ...upwardFeedback];
    const peerCount = peerFeedback.length;
    const managerCount = mgrFeedback.length;
    const selfCount = selfFeedback.length;

    const combinedFeedback = [...peerFeedback, ...mgrFeedback, ...selfFeedback];
    const uniqueEmployees = new Set(
      combinedFeedback.map((f) => f.recipientId).filter(Boolean),
    ).size;

    const totalFeedback = peerCount + managerCount + selfCount;
    const avgPerEmployee = uniqueEmployees
      ? totalFeedback / uniqueEmployees
      : 0;

    const anonymityCount =
      peerFeedback.filter((f) => f.isAnonymous).length +
      mgrFeedback.filter((f) => f.isAnonymous).length +
      selfFeedback.filter((f) => f.isAnonymous).length;

    const anonymityRate = totalFeedback ? anonymityCount / totalFeedback : 0;

    // 5) Assessment activity KPIs (cycle-scoped)
    const allAssessmentRows = await this.db
      .select({
        revieweeId: performanceAssessments.revieweeId,
        status: performanceAssessments.status,
        finalScore: assessmentConclusions.finalScore,
        promotionRecommendation: assessmentConclusions.promotionRecommendation,
      })
      .from(performanceAssessments)
      .leftJoin(
        assessmentConclusions,
        eq(assessmentConclusions.assessmentId, performanceAssessments.id),
      )
      .where(
        and(
          eq(performanceAssessments.companyId, user.companyId),
          eq(performanceAssessments.cycleId, performanceCycle.id),
        ),
      )
      .execute();
    const assessmentRows = keep(allAssessmentRows, (a) => a.revieweeId);

    const totalAssessments = assessmentRows.length;
    const submitted = assessmentRows.filter(
      (a) => a.status === 'submitted',
    ).length;
    const inProgress = assessmentRows.filter(
      (a) => a.status === 'in_progress',
    ).length;
    const notStarted = assessmentRows.filter(
      (a) => a.status === 'not_started',
    ).length;

    const scored = assessmentRows
      .map((a) => a.finalScore)
      .filter((v) => v != null) as number[];

    const avgScore = scored.length
      ? scored.reduce((s, v) => s + v, 0) / scored.length
      : 0;

    const recommendationCounts = assessmentRows.reduce(
      (acc, a) => {
        const r = (a.promotionRecommendation || 'none') as string;
        acc[r] = (acc[r] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // 6) Top performers: each person once, at their best score
    const seen = new Set<string>();
    const rankedEmployees = topEmployees
      .filter((employee) => {
        if (seen.has(employee.employeeId)) return false;
        seen.add(employee.employeeId);
        return true;
      })
      .slice(0, 5);

    return {
      performanceCycle,
      goalPerformance: {
        totalGoals,
        completedGoals,
        overdueGoals,
      },
      feedbackActivity: {
        peerCount,
        managerCount,
        selfCount,
        avgPerEmployee,
        anonymityRate,
      },
      assessmentActivity: {
        total: totalAssessments,
        submitted,
        inProgress,
        notStarted,
        avgScore,
        recommendationCounts,
      },
      topEmployees: rankedEmployees,
    };
  }
}
