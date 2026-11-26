/** The most choices a dropdown question can have. */
export const MAX_QUESTION_OPTIONS = 20;

/**
 * A dropdown's choices, tidied: trimmed, blanks and repeats dropped (ignoring
 * case), up to the limit. Anything that isn't a list gives no choices.
 */
export function cleanQuestionOptions(options: unknown): string[] {
  if (!Array.isArray(options)) return [];
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const option of options) {
    if (typeof option !== 'string') continue;
    const text = option.trim().slice(0, 120);
    const key = text.toLowerCase();
    if (!text || seen.has(key)) continue;
    seen.add(key);
    cleaned.push(text);
    if (cleaned.length === MAX_QUESTION_OPTIONS) break;
  }
  return cleaned;
}
