export type RollupObjective = { id: string; parentId: string | null };
export type RollupTask = {
  objectiveId: string;
  /** Copies of one team task share this, and count once. */
  sharedTaskId: string | null;
  id: string;
  progress: number;
};
export type Rollup = { progress: number | null; taskCount: number };

/**
 * Progress for each objective: the plain average of its own tasks and its
 * child objectives. Anything with no tasks anywhere below it has no progress
 * yet, and doesn't drag its parent down.
 */
export function rollupObjectives(
  objectives: RollupObjective[],
  tasks: RollupTask[],
): Map<string, Rollup> {
  const known = new Set(objectives.map((o) => o.id));
  const children = new Map<string, string[]>();
  for (const objective of objectives) {
    if (!objective.parentId || !known.has(objective.parentId)) continue;
    const list = children.get(objective.parentId) ?? [];
    list.push(objective.id);
    children.set(objective.parentId, list);
  }

  const ownTasks = new Map<string, Map<string, number>>();
  for (const task of tasks) {
    const own = ownTasks.get(task.objectiveId) ?? new Map<string, number>();
    own.set(task.sharedTaskId ?? task.id, task.progress);
    ownTasks.set(task.objectiveId, own);
  }

  const done = new Map<string, Rollup>();
  const visit = (id: string, path: Set<string>): Rollup => {
    const seen = done.get(id);
    if (seen) return seen;
    if (path.has(id)) return { progress: null, taskCount: 0 }; // a loop in the data
    path.add(id);

    const parts: number[] = [...(ownTasks.get(id)?.values() ?? [])];
    let taskCount = parts.length;
    for (const child of children.get(id) ?? []) {
      const below = visit(child, path);
      taskCount += below.taskCount;
      if (below.progress !== null) parts.push(below.progress);
    }
    path.delete(id);

    const result: Rollup = {
      progress: parts.length
        ? Math.round(
            parts.reduce((sum, value) => sum + value, 0) / parts.length,
          )
        : null,
      taskCount,
    };
    done.set(id, result);
    return result;
  };

  for (const objective of objectives) visit(objective.id, new Set());
  return done;
}
