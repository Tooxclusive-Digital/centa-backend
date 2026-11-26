/** One rating answer: a person's score for a question about a competency. */
export type CompetencyRating = {
  employeeId: string;
  competency: string;
  rating: number;
};

/**
 * How many people sit at each level of each competency. Each person's level
 * is the average of their ratings for that competency, rounded to a whole
 * level from 1 to 5, and named from the competency levels when there are some.
 */
export function competencyHeatmap(
  ratings: CompetencyRating[],
  levelNames: Map<number, string> = new Map(),
): Record<string, Record<string, number>> {
  const perPerson = new Map<
    string,
    { competency: string; total: number; count: number }
  >();
  for (const { employeeId, competency, rating } of ratings) {
    if (!Number.isFinite(rating) || rating <= 0) continue;
    const key = `${competency}\u0000${employeeId}`;
    const entry = perPerson.get(key) ?? { competency, total: 0, count: 0 };
    entry.total += rating;
    entry.count += 1;
    perPerson.set(key, entry);
  }

  const heatmap: Record<string, Record<string, number>> = {};
  for (const { competency, total, count } of perPerson.values()) {
    const level = Math.min(5, Math.max(1, Math.round(total / count)));
    const name = levelNames.get(level) ?? `Level ${level}`;
    heatmap[competency] ??= {};
    heatmap[competency][name] = (heatmap[competency][name] ?? 0) + 1;
  }
  return heatmap;
}
