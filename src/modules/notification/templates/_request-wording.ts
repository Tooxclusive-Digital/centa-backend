/** "View Request" → "View request": buttons read in sentence case. */
export const sentenceCase = (text: string) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase() : text;

/** "Leave request approved", or "Leave request to review" while it waits. */
export function requestHeadline(kind: string, statusTitle: string) {
  const status = statusTitle.trim().toLowerCase();
  return status === 'pending' || status === 'requested'
    ? `${kind} request to review`
    : `${kind} request ${status}`;
}
