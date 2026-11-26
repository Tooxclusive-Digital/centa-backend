import { and, eq } from 'drizzle-orm';
import type { db } from 'src/drizzle/types/drizzle';
import {
  performanceReviewQuestions,
  performanceReviewTemplates,
  performanceTemplateQuestions,
} from 'src/drizzle/schema';
import { assessmentResponses } from './schema/performance-assessment-responses.schema';

/** An answer counts once it has some text, ignoring empty editor markup. */
export function hasAnswer(response: unknown): boolean {
  if (response === null || response === undefined) return false;
  const text = String(response)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .trim();
  return text.length > 0;
}

/** Names up to three unanswered questions, then how many more. */
export function requiredQuestionsMessage(missing: string[]): string {
  const shown = missing.slice(0, 3).map((question) => `“${question}”`);
  const more = missing.length - shown.length;
  return `Answer the required questions first: ${shown.join(', ')}${
    more > 0 ? ` and ${more} more` : ''
  }.`;
}

/**
 * The questions on a review's template marked Is Mandatory that it hasn't
 * answered yet. Reviews without a questionnaire have none.
 */
export async function unansweredRequiredQuestions(
  database: db,
  assessmentId: string,
  templateId: string,
): Promise<string[]> {
  const [template] = await database
    .select({
      includeQuestionnaire: performanceReviewTemplates.includeQuestionnaire,
    })
    .from(performanceReviewTemplates)
    .where(eq(performanceReviewTemplates.id, templateId))
    .limit(1);
  if (!template?.includeQuestionnaire) return [];

  const rows = await database
    .select({
      question: performanceReviewQuestions.question,
      response: assessmentResponses.response,
    })
    .from(performanceTemplateQuestions)
    .innerJoin(
      performanceReviewQuestions,
      eq(
        performanceTemplateQuestions.questionId,
        performanceReviewQuestions.id,
      ),
    )
    .leftJoin(
      assessmentResponses,
      and(
        eq(assessmentResponses.assessmentId, assessmentId),
        eq(assessmentResponses.questionId, performanceReviewQuestions.id),
      ),
    )
    .where(
      and(
        eq(performanceTemplateQuestions.templateId, templateId),
        eq(performanceReviewQuestions.isMandatory, true),
      ),
    )
    .orderBy(performanceTemplateQuestions.order);

  return rows
    .filter((row) => !hasAnswer(row.response))
    .map((row) => row.question);
}
