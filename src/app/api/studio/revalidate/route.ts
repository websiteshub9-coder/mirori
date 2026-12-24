import type { NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api/responses";
import { applyRevalidation } from "@/lib/sanity/revalidate";
import { isWebsiteContentType, planRevalidation } from "@/lib/sanity/revalidate-map";
import { getClientIp } from "@/lib/security/client-ip";
import { startCooldown } from "@/lib/security/rate-limit";
import { getSanityClient } from "@/sanity/client";

const PUBLISHED_ID = /^(?!drafts\.|versions\.)[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const RECENT_MS = 24 * 60 * 60 * 1000;

type PublishedDocument = { _type: string; _updatedAt: string; slug?: string | null };

/**
 * Called by Studio right after a publish, unpublish or delete, so the website refreshes even
 * when the webhook is missing, and the editor sees whether it worked.
 *
 * No secret: Studio code is public, so it could not keep one. The caller is not trusted
 * instead. The published document is read back from Sanity, and only a recent change is
 * refreshed. A call can never change content; the worst it can do is refresh a page.
 */
export async function POST(request: NextRequest) {
  const cooldown = startCooldown({
    key: `studio-refresh:${getClientIp(request)}`,
    limit: 60,
    windowMs: 60_000,
  });
  if (!cooldown.allowed) {
    return jsonError(429, "cooldown", "Too many refreshes. Please wait a moment.", {
      headers: { "Retry-After": String(cooldown.retryAfterSeconds) },
    });
  }

  let body: { id?: unknown; type?: unknown };
  try {
    body = JSON.parse(await request.text()) as typeof body;
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }

  const id = typeof body?.id === "string" ? body.id : "";
  const type = typeof body?.type === "string" ? body.type : "";
  if (!PUBLISHED_ID.test(id) || !isWebsiteContentType(type)) {
    return jsonError(400, "invalid_document", "Unknown document.");
  }

  const client = getSanityClient();
  if (!client) return jsonError(503, "sanity_not_configured", "Sanity is not configured.");

  let published: PublishedDocument | null;
  try {
    published = await client.fetch<PublishedDocument | null>(
      `*[_id == $id][0]{ _type, _updatedAt, "slug": slug.current }`,
      { id },
      { cache: "no-store" },
    );
  } catch {
    console.error("[studio-refresh] could not read the document from Sanity", { type });
    return jsonError(502, "sanity_unavailable", "Could not reach Sanity. Please try again.");
  }

  // No published version means it was unpublished or deleted: refresh so it disappears.
  if (published && Date.now() - Date.parse(published._updatedAt) > RECENT_MS) {
    return jsonError(409, "not_recent", "This document has not been published recently.");
  }

  const plan = planRevalidation({
    _type: published?._type ?? type,
    slug: published?.slug ?? undefined,
  });
  applyRevalidation(plan);
  console.info("[studio-refresh] refreshed", { type, removed: !published, tags: plan.tags });
  return jsonOk({ refreshed: true, removed: !published });
}
