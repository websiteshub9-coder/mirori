import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api/responses";
import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { isValidApiKey } from "@/lib/security/api-key";

/**
 * Same-origin helper for Studio → website cache refresh.
 *
 * - Development: open to localhost Studio after Publish (no secret required).
 * - Production: requires SANITY_REVALIDATE_SECRET (prefer the Sanity webhook).
 */
export async function POST(request: NextRequest) {
  const isDev = process.env.NODE_ENV === "development";
  const expected = process.env.SANITY_REVALIDATE_SECRET?.trim() || undefined;

  if (!isDev) {
    if (!expected) {
      return jsonError(
        503,
        "revalidate_not_configured",
        "Cache revalidation is not configured.",
      );
    }
    const provided =
      request.headers.get("x-mirori-revalidate-secret")?.trim() ||
      request.headers.get("authorization")?.replace(/^bearer\s+/i, "").trim() ||
      null;
    if (!isValidApiKey(provided, expected)) {
      return jsonError(401, "unauthorized", "Invalid revalidation secret.");
    }
  }

  let body: { _type?: string; slug?: string | { current?: string } } = {};
  try {
    const text = await request.text();
    if (text.trim()) {
      body = JSON.parse(text) as typeof body;
    }
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }

  const plan = planRevalidation(body._type ? body : { _type: "homepage" });
  for (const tag of plan.tags) {
    revalidateTag(tag, "max");
  }
  for (const path of plan.paths) {
    revalidatePath(path);
  }

  return jsonOk({
    revalidated: true,
    mode: isDev ? "development" : "production",
    tags: plan.tags,
    paths: plan.paths,
  });
}
