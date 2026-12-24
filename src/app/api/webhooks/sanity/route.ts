import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

import { jsonError, jsonOk } from "@/lib/api/responses";
import { applyRevalidation } from "@/lib/sanity/revalidate";
import { isWebsiteContentType, planRevalidation } from "@/lib/sanity/revalidate-map";
import { isValidApiKey } from "@/lib/security/api-key";
import { runAfterResponse } from "@/lib/webhooks/after-response";
import { dispatchContentPublished, isFirstPublication } from "@/lib/webhooks/content-published";
import { dataset } from "@/sanity/env";

type WebhookBody = {
  _type?: unknown;
  _id?: unknown;
  slug?: string | { current?: string } | null;
  /** Optional projection field; see docs/integrations/webhooks.md. */
  becamePublic?: unknown;
};

/** Names of the credentials that were sent, for diagnosing a rejected call. Never values. */
function describeCredentials(request: NextRequest): string[] {
  return ["x-sanity-webhook-secret", "sanity-webhook-signature", "authorization"].filter((name) =>
    request.headers.has(name),
  );
}

/**
 * Two ways to authenticate, both with SANITY_REVALIDATE_SECRET:
 * the `x-sanity-webhook-secret` header (or Bearer / ?secret=), or the signature Sanity adds
 * when the value is typed into the webhook's own "Secret" field.
 */
async function isAuthentic(request: NextRequest, secret: string): Promise<boolean> {
  const authorization = request.headers.get("authorization");
  const provided =
    request.headers.get("x-sanity-webhook-secret")?.trim() ||
    request.nextUrl.searchParams.get("secret") ||
    (authorization?.toLowerCase().startsWith("bearer ") ? authorization.slice(7).trim() : null);
  if (provided) return isValidApiKey(provided, secret);

  if (!request.headers.has("sanity-webhook-signature")) return false;
  try {
    const { isValidSignature } = await parseBody(request.clone() as NextRequest, secret);
    return isValidSignature === true;
  } catch {
    return false;
  }
}

/** Sanity publish webhook: refreshes the pages that show the changed document. */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret) {
    console.error("[sanity-webhook] SANITY_REVALIDATE_SECRET is missing");
    return jsonError(
      503,
      "webhook_not_configured",
      "Sanity webhook revalidation is not configured.",
    );
  }

  if (!(await isAuthentic(request, secret))) {
    console.warn("[sanity-webhook] rejected", { credentialsSent: describeCredentials(request) });
    return jsonError(401, "unauthorized", "Invalid webhook secret.");
  }

  let body: WebhookBody;
  try {
    body = JSON.parse(await request.text()) as WebhookBody;
  } catch {
    console.warn("[sanity-webhook] body is not JSON");
    return jsonError(400, "invalid_json", "Webhook body must be valid JSON.");
  }

  const type = typeof body?._type === "string" ? body._type : undefined;
  if (!type) {
    console.warn("[sanity-webhook] payload has no _type; check the webhook projection");
    return jsonError(400, "missing_type", "Webhook projection must include _type.");
  }

  const sourceDataset = request.headers.get("sanity-dataset");
  if (sourceDataset && sourceDataset !== dataset) {
    console.warn("[sanity-webhook] ignored: sent from another dataset");
    return jsonOk({ received: true, ignored: true, type });
  }

  const operation = request.headers.get("sanity-operation");
  const id = typeof body._id === "string" ? body._id : "";
  if (!isWebsiteContentType(type) || /^(drafts|versions)\./.test(id)) {
    return jsonOk({ received: true, ignored: true, type });
  }

  const plan = planRevalidation({ _type: type, slug: body.slug ?? undefined });
  applyRevalidation(plan);
  const isShareable = type === "blogPost" || type === "galleryItem";
  if (id && isShareable && isFirstPublication(operation, body.becamePublic)) {
    runAfterResponse(() => dispatchContentPublished(id));
  }
  console.info("[sanity-webhook] refreshed", { type, operation, tags: plan.tags });
  return jsonOk({ received: true, type, tags: plan.tags, paths: plan.paths });
}
