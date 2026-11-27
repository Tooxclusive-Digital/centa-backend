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
 * A step that finds nobody, or only the person asking, is skipped rather
 * than handed to the CEO, and so is a step that lands on the same person as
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
    const approverId = await resolve(step);
    if (!approverId || approverId === requesterUserId) continue;
    if (chain[chain.length - 1]?.approverId === approverId) continue;
    chain.push({
      level: chain.length,
      approverRole: step,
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
