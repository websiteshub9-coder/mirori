/**
 * Small in-memory submission cooldown.
 *
 * This is a courtesy limit, not production-grade rate limiting: each server instance
 * keeps its own counts and loses them on restart. Turnstile is the spam protection.
 */

export type CooldownOptions = {
  key: string;
  /** Submissions allowed within the window. */
  limit: number;
  windowMs: number;
};

type Entry = { count: number; resetAt: number };

const entries = new Map<string, Entry>();

/** Counts one submission. `retryAfterSeconds` is 0 when it is allowed. */
export function startCooldown({ key, limit, windowMs }: CooldownOptions): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  for (const [storedKey, entry] of entries) {
    if (entry.resetAt <= now) entries.delete(storedKey);
  }

  const entry = entries.get(key);
  if (!entry) {
    entries.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  if (entry.count >= limit) {
    return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
  }
  entry.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Gives a submission back after a failed send, so the visitor can retry at once. */
export function releaseCooldown(key: string): void {
  const entry = entries.get(key);
  if (!entry) return;
  entry.count -= 1;
  if (entry.count <= 0) entries.delete(key);
}

export function __resetCooldownsForTests(): void {
  entries.clear();
}
