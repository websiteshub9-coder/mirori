import { createHash } from "node:crypto";

/**
 * Rate limiting that every server instance shares, for write endpoints without Turnstile.
 *
 * Vercel runs many short-lived instances, so counting in memory cannot enforce a limit.
 * This adapter asks an external counter instead. None is provisioned: the integration
 * endpoint refuses requests in production until one is configured.
 * The contract is in docs/integrations/webhooks.md.
 */

export type RateLimitResult =
  | { status: "allowed" }
  | { status: "limited"; retryAfterSeconds: number }
  | { status: "unavailable" };

export interface RateLimiter {
  consume(input: { key: string; limit: number; windowSeconds: number }): Promise<RateLimitResult>;
}

function httpRateLimiter(url: string, token: string): RateLimiter {
  return {
    async consume({ key, limit, windowSeconds }) {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          // Hashed: the counter never sees which caller this is.
          body: JSON.stringify({
            key: createHash("sha256").update(key).digest("hex"),
            limit,
            windowSeconds,
          }),
          signal: AbortSignal.timeout(2_000),
          redirect: "error",
          cache: "no-store",
        });
        if (!response.ok) return { status: "unavailable" };
        const body = (await response.json()) as { allowed?: unknown; retryAfterSeconds?: unknown };
        if (body.allowed === true) return { status: "allowed" };
        if (body.allowed !== false) return { status: "unavailable" };
        const seconds = Number(body.retryAfterSeconds);
        return {
          status: "limited",
          retryAfterSeconds: seconds > 0 ? Math.min(Math.ceil(seconds), 86_400) : windowSeconds,
        };
      } catch {
        return { status: "unavailable" };
      }
    },
  };
}

export function getPersistentRateLimiter(): RateLimiter | null {
  const url = process.env.MIRORI_RATE_LIMIT_URL?.trim();
  const token = process.env.MIRORI_RATE_LIMIT_TOKEN?.trim();
  if (!url || !token || !url.startsWith("https://")) return null;
  return httpRateLimiter(url, token);
}
