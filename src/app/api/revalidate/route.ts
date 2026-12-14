import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api/responses";
import { planRevalidation } from "@/lib/sanity/revalidate-map";
import { isValidApiKey } from "@/lib/security/api-key";

function getRevalidateSecret(): string | undefined {
  return process.env.SANITY_REVALIDATE_SECRET?.trim() || undefined;
}

function extractSecret(request: NextRequest): string | null {
  const header = request.headers.get("x-mirori-revalidate-secret");
  if (header?.trim()) return header.trim();
  const auth = request.headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return request.nextUrl.searchParams.get("secret");
}

/**
 * On-demand cache revalidation — protected by SANITY_REVALIDATE_SECRET.
 * Body (optional): { _type?, slug? } to scope tags/paths.
 */
export async function POST(request: NextRequest) {
  const expected = getRevalidateSecret();
  if (!expected) {
    return jsonError(
      503,
      "revalidate_not_configured",
      "Cache revalidation is not configured.",
    );
  }

  if (!isValidApiKey(extractSecret(request), expected)) {
    return jsonError(401, "unauthorized", "Invalid revalidation secret.");
  }

  let body: { _type?: string; slug?: string | { current?: string }; tags?: string[] } =
    {};
  try {
    const text = await request.text();
    if (text.trim()) {
      body = JSON.parse(text) as typeof body;
    }
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }

  const plan = planRevalidation(body);
  const tags = body.tags?.length ? [...new Set([...plan.tags, ...body.tags])] : plan.tags;

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }
  for (const path of plan.paths) {
    revalidatePath(path);
  }

  return jsonOk({
    revalidated: true,
    tags,
    paths: plan.paths,
  });
}
