import { createClient, type QueryParams } from "next-sanity";

import { apiVersion, dataset, getSanityReadToken, isSanityConfigured, projectId } from "./env";
import { completeContent } from "./lib/complete-content";

export type SanityFetchOptions = {
  query: string;
  params?: QueryParams;
  preview?: boolean;
  /** Next.js cache tags for on-demand revalidation. */
  tags?: string[];
  /** ISR revalidate window in seconds. Ignored in preview mode. */
  revalidate?: number | false;
};

/**
 * Published-content client.
 * Uses the API (not CDN) so on-demand revalidation always receives fresh
 * published documents instead of a potentially stale CDN edge cache.
 */
export function getSanityClient() {
  if (!isSanityConfigured()) {
    return null;
  }

  return createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
    perspective: "published",
  });
}

/**
 * Draft/preview client — requires a read token. Server-only.
 */
export function getSanityPreviewClient() {
  if (!isSanityConfigured()) {
    return null;
  }

  const token = getSanityReadToken();
  if (!token) {
    return null;
  }

  return createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
    token,
    perspective: "previewDrafts",
    stega: {
      enabled: true,
      studioUrl: "/studio",
    },
  });
}

/**
 * Centralized Sanity fetch boundary.
 * Returns `null` when Sanity is not configured — never invents production content.
 * Development fixtures must be opted into explicitly (see src/sanity/fixtures).
 */
export async function sanityFetch<T>({
  query,
  params = {},
  preview = false,
  tags = [],
  revalidate = 60,
}: SanityFetchOptions): Promise<T | null> {
  const client = preview ? getSanityPreviewClient() : getSanityClient();
  if (!client) return null;

  if (preview) {
    return completeContent(await client.fetch<T>(query, params, { cache: "no-store" }));
  }

  // Local Studio publishes cannot reach this machine via Sanity cloud webhooks.
  // Skip the Next.js Data Cache in development so a normal refresh shows the
  // newly published document. Production keeps tagged ISR + webhook revalidation.
  if (process.env.NODE_ENV === "development") {
    return completeContent(await client.fetch<T>(query, params, { cache: "no-store" }));
  }

  return completeContent(await client.fetch<T>(query, params, { next: { revalidate, tags } }));
}

export function getContentErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Unknown Sanity content error";
}
