/**
 * Server-only client-preview mode for Vercel review deployments.
 *
 * When MIRORI_PREVIEW_MODE=true, CMS loaders may serve the isolated demonstration
 * fixtures so the site renders without Sanity credentials.
 *
 * Rules:
 * - Must be set explicitly (never inferred from NODE_ENV or Vercel env).
 * - Must never be NEXT_PUBLIC_ — this is a server decision only.
 * - Production without this flag uses published Sanity content (or a controlled empty fallback).
 */

export const MIRORI_PREVIEW_MODE_FLAG = "MIRORI_PREVIEW_MODE";

/** True when the dedicated server-side preview flag is explicitly enabled. */
export function isMiroriPreviewMode(): boolean {
  return process.env.MIRORI_PREVIEW_MODE === "true";
}
