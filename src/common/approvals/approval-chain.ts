import { canonicalApprover, isPersonStep } from './approval-steps';

/** The roles that cover for others. Their own steps are skipped, never escalated. */
const COVER_ROLES = new Set(['hr_manager', 'admin', 'super_admin']);

export type ChainLevel = {
  level: number;
  approverRole: string;
  approverId: string;
  status: 'pending';
  actionedAt: null;
};

/**
 * Turns the configured approval steps into who approves, in order.
 *
 * A role step such as finance or payroll that finds nobody, or only the
 * person asking, goes to the fallback instead: HR has the authority when
 * nobody in the role can take it. Other steps that find nobody (the line
 * manager, or HR's own step when HR is asking) are skipped rather than
 * handed up to the CEO, and so is a step that lands on the same person as
 * the step before (an HR manager who is also the line manager approves
 * once). If no step finds anyone, the fallback approves alone: HR first,
 * then an admin, then the super admin.
 */
export async function planApprovalChain(
  steps: string[],
  resolve: (step: string) => Promise<string | null>,
  requesterUserId: string | null | undefined,
  fallback: () => Promise<{ userId: string; role: string } | null>,
): Promise<ChainLevel[]> {
  const chain: ChainLevel[] = [];
  for (const step of steps) {
    let approverId = await resolve(step);
    let approverRole = step;
    // Finance, payroll and other roles HR can cover for.
    const coverable =
      !isPersonStep(step) && !COVER_ROLES.has(canonicalApprover(step));
    if ((!approverId || approverId === requesterUserId) && coverable) {
      const cover = await fallback();
      approverId = cover?.userId ?? null;
      approverRole = cover?.role ?? step;
    }
    if (!approverId || approverId === requesterUserId) continue;
    if (chain[chain.length - 1]?.approverId === approverId) continue;
    chain.push({
      level: chain.length,
      approverRole,
      approverId,
      status: 'pending',
      actionedAt: null,
    });
  }
  if (chain.length) return chain;

  const last = await fallback();
  return last
    ? [
        {
          level: 0,
          approverRole: last.role,
          approverId: last.userId,
          status: 'pending',
          actionedAt: null,
        },
      ]
    : [];
}
