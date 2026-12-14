/**
 * Production-capable rate limiting.
 *
 * Strategy:
 * - Prefer Upstash Redis REST (UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN)
 *   so limits are shared across serverless instances.
 * - Development without Upstash: process-local in-memory limiter (not production-safe).
 * - Explicit MIRORI_PREVIEW_MODE without Upstash: in-memory limiter (preview only;
 *   still rate-limits per instance; never pretends email delivery succeeded).
 * - Production without Upstash (and without preview mode): fail closed — write
 *   endpoints must refuse the request rather than silently running unprotected.
 *
 * Limitations: durable multi-region quotas require Upstash (or equivalent) credentials
 * from the client. In-memory maps are not shared across Vercel instances.
 */

import { isMiroriPreviewMode } from "@/lib/runtime/preview-mode";

export type RateLimitResult = {
  success: boolean;
  remaining: number;
  resetAt: number;
  /** True when the limiter could not run and production policy blocked the request. */
  unavailable?: boolean;
};

export type RateLimitOptions = {
  key: string;
  limit: number;
  windowMs: number;
};

type MemoryEntry = { count: number; resetAt: number };

const memoryStore = new Map<string, MemoryEntry>();

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/$/, ""), token };
}

export function isSharedRateLimitConfigured(): boolean {
  return getUpstashConfig() !== null;
}

function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === "production";
}

async function checkUpstashRateLimit(
  options: RateLimitOptions,
  config: { url: string; token: string },
): Promise<RateLimitResult> {
  const bucket = Math.floor(Date.now() / options.windowMs);
  const redisKey = `rl:${options.key}:${bucket}`;
  const resetAt = (bucket + 1) * options.windowMs;
  const ttlSeconds = Math.max(1, Math.ceil(options.windowMs / 1000) + 1);

  // Pipeline: INCR then EXPIRE (only set TTL when key is new / count === 1)
  const response = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", redisKey],
      ["EXPIRE", redisKey, ttlSeconds],
    ]),
    signal: AbortSignal.timeout(5_000),
  });

  if (!response.ok) {
    throw new Error(`Upstash rate-limit HTTP ${response.status}`);
  }

  const payload = (await response.json()) as Array<{ result?: number }>;
  const count = Number(payload?.[0]?.result ?? 0);
  const remaining = Math.max(0, options.limit - count);

  return {
    success: count <= options.limit,
    remaining,
    resetAt,
  };
}

function checkMemoryRateLimit(options: RateLimitOptions): RateLimitResult {
  const now = Date.now();
  const existing = memoryStore.get(options.key);

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + options.windowMs;
    memoryStore.set(options.key, { count: 1, resetAt });
    return { success: true, remaining: options.limit - 1, resetAt };
  }

  existing.count += 1;
  memoryStore.set(options.key, existing);
  return {
    success: existing.count <= options.limit,
    remaining: Math.max(0, options.limit - existing.count),
    resetAt: existing.resetAt,
  };
}

/**
 * Check a named rate-limit bucket.
 * Production without shared storage fails closed (success: false, unavailable: true).
 */
export async function checkRateLimit(options: RateLimitOptions): Promise<RateLimitResult> {
  const upstash = getUpstashConfig();

  if (upstash) {
    try {
      return await checkUpstashRateLimit(options, upstash);
    } catch {
      // Provider outage must not silently disable protection in production.
      // Preview mode may fall through to memory so client review stays usable.
      if (isProductionRuntime() && !isMiroriPreviewMode()) {
        return {
          success: false,
          remaining: 0,
          resetAt: Date.now() + options.windowMs,
          unavailable: true,
        };
      }
      // Development / preview: fall through to memory so local work can continue.
    }
  }

  if (isProductionRuntime() && !isMiroriPreviewMode()) {
    return {
      success: false,
      remaining: 0,
      resetAt: Date.now() + options.windowMs,
      unavailable: true,
    };
  }

  return checkMemoryRateLimit(options);
}

/** Test helper — clears the in-memory store. */
export function __resetMemoryRateLimitStoreForTests(): void {
  memoryStore.clear();
}
