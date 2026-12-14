import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api/responses";
import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { isValidApiKey } from "@/lib/security/api-key";

function getRevalidateSecret(): string | undefined {
  return process.env.SANITY_REVALIDATE_SECRET?.trim() || undefined;
}

/**
 * Sanity publish webhook receiver.
 * Configure in Sanity with a secret query param or Authorization bearer matching
 * SANITY_REVALIDATE_SECRET. Payload should include `_type` and optionally `slug`.
 */
export async function POST(request: NextRequest) {
  const expected = getRevalidateSecret();
  if (!expected) {
    return jsonError(
      503,
      "webhook_not_configured",
      "Sanity webhook revalidation is not configured.",
    );
  }

  const provided =
    request.headers.get("x-sanity-webhook-secret")?.trim() ||
    request.nextUrl.searchParams.get("secret") ||
    (request.headers.get("authorization")?.toLowerCase().startsWith("bearer ")
      ? request.headers.get("authorization")!.slice(7).trim()
      : null);

  if (!isValidApiKey(provided, expected)) {
    return jsonError(401, "unauthorized", "Invalid webhook secret.");
  }

  let body: {
    _type?: string;
    slug?: string | { current?: string };
    _id?: string;
  } = {};

  try {
    const text = await request.text();
    if (text.trim()) {
      body = JSON.parse(text) as typeof body;
    }
  } catch {
    return jsonError(400, "invalid_json", "Webhook body must be valid JSON.");
  }

  const plan = planRevalidation(body);

  for (const tag of plan.tags) {
    revalidateTag(tag, "max");
  }
  for (const path of plan.paths) {
    revalidatePath(path);
  }

  return jsonOk({
    received: true,
    type: body._type ?? null,
    tags: plan.tags,
    paths: plan.paths,
  });
}
