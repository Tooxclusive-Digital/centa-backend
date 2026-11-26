/** Who can see a new task, from the company's task policy. */
export type TaskVisibility = 'company' | 'manager' | 'private';

/**
 * Whether someone can see a task, by the visibility it was created with:
 * Company, anyone in the company; Manager, the owner and the managers above
 * them; Private, only the owner and HR. Whoever assigned a task always sees
 * it, and a private task waiting for approval is open to the line manager
 * who decides it. Tasks from before visibility existed follow the reporting
 * line, as Manager does.
 */
export function canSeeTask(
  task: {
    visibility?: TaskVisibility | null;
    employeeId?: string | null;
    assignedBy?: string | null;
    status?: string | null;
  },
  viewer: {
    userId: string;
    employeeId: string | null;
    seesEveryone: boolean;
    /** The owner is this person or someone under them. */
    inLine: boolean;
    /** This person decides the owner's approvals. */
    isLineManager: boolean;
  },
): boolean {
  if (viewer.seesEveryone) return true;
  if (task.employeeId && task.employeeId === viewer.employeeId) return true;
  if (task.assignedBy && task.assignedBy === viewer.userId) return true;
  if (task.visibility === 'company') return true;
  if (task.visibility === 'private') {
    return task.status === 'pending_approval' && viewer.isLineManager;
  }
  return viewer.inLine;
}
