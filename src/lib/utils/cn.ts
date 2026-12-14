/**
 * Lightweight className joiner — avoids pulling in a utility library for Phase 1.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
