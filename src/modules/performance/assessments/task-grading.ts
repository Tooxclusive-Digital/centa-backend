/** What a task needs for scoring. Ratings are 1 to 5 stars. */
export type GradedTask = {
  weight: number | null;
  isShared: boolean;
  /** Their own rating; on a shared task, their contribution. */
  rating: number | null;
  /** The team's result, shared tasks only. */
  teamRating: number | null;
};

export const DEFAULT_TEAM_WEIGHT = 50;

const percent = (stars: number) => (stars / 5) * 100;

/**
 * One task as a score out of 100, or null if it isn't rated yet. A shared
 * task blends the team's result and the person's part, using the company's
 * split. With only one of the two rated, that one stands alone.
 */
export function taskScore(task: GradedTask, teamWeight: number): number | null {
  if (!task.isShared) {
    return task.rating === null ? null : percent(task.rating);
  }
  if (task.rating === null && task.teamRating === null) return null;
  if (task.rating === null) return percent(task.teamRating as number);
  if (task.teamRating === null) return percent(task.rating);
  const teamShare = teamWeight / 100;
  return (
    teamShare * percent(task.teamRating) +
    (1 - teamShare) * percent(task.rating)
  );
}

/**
 * The final score the ratings point to: rated tasks, averaged by task
 * weight. If no rated task has a weight, each counts the same. Null until
 * something is rated.
 */
export function suggestedScore(
  tasks: GradedTask[],
  teamWeight: number,
): number | null {
  const scored = tasks.flatMap((task) => {
    const score = taskScore(task, teamWeight);
    return score === null ? [] : [{ score, weight: task.weight ?? 0 }];
  });
  if (!scored.length) return null;

  const totalWeight = scored.reduce((sum, row) => sum + row.weight, 0);
  const total =
    totalWeight > 0
      ? scored.reduce((sum, row) => sum + row.score * row.weight, 0) /
        totalWeight
      : scored.reduce((sum, row) => sum + row.score, 0) / scored.length;
  return Math.round(total);
}

/** The team share of a shared task's score, always 0 to 100. */
export function readTeamWeight(raw: unknown): number {
  if (raw === undefined || raw === null || raw === '') {
    return DEFAULT_TEAM_WEIGHT;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) return DEFAULT_TEAM_WEIGHT;
  return Math.min(100, Math.max(0, Math.round(value)));
}
