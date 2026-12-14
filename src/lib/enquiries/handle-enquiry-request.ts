import { NextResponse, type NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api/responses";
import { deliverEnquiry } from "@/lib/enquiries/deliver";
import { getClientIp } from "@/lib/security/client-ip";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import {
  enquirySchema,
  formatEnquiryZodErrors,
} from "@/lib/validation/enquiry";

export type EnquiryRequestOptions = {
  /** When true, require Turnstile verification (website form). */
  requireTurnstile: boolean;
  /** Rate-limit key prefix, e.g. "enquiry:web" or "enquiry:api". */
  rateLimitPrefix: string;
  /** Default source when body omits it. */
  defaultSource: "website" | "api";
  rateLimit?: number;
  rateWindowMs?: number;
};

/**
 * Shared POST handler body for website and integration enquiry endpoints.
 */
export async function handleEnquiryRequest(
  request: NextRequest,
  options: EnquiryRequestOptions,
) {
  const ip = getClientIp(request);
  const rate = await checkRateLimit({
    key: `${options.rateLimitPrefix}:${ip}`,
    limit: options.rateLimit ?? 8,
    windowMs: options.rateWindowMs ?? 15 * 60 * 1000,
  });

  if (!rate.success) {
    return jsonError(
      429,
      rate.unavailable ? "rate_limit_unavailable" : "rate_limited",
      rate.unavailable
        ? "Enquiry protection is temporarily unavailable. Please try again later."
        : "Too many enquiries. Please wait a few minutes and try again.",
      {
        headers: {
          "Retry-After": String(
            Math.max(1, Math.ceil((rate.resetAt - Date.now()) / 1000)),
          ),
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonError(400, "invalid_body", "Request body must be a JSON object.");
  }

  const raw = body as Record<string, unknown>;
  if (typeof raw.website === "string" && raw.website.length > 0) {
    // Honeypot tripped — acknowledge without delivering.
    return jsonOk({
      reference: "MIR-INVALID",
      message: "Thank you. We will be in touch shortly.",
    });
  }

  const parsed = enquirySchema.safeParse({
    ...raw,
    source: raw.source ?? options.defaultSource,
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "validation_error",
          message: "Please correct the highlighted fields.",
          fields: formatEnquiryZodErrors(parsed.error),
        },
      },
      { status: 422 },
    );
  }

  if (options.requireTurnstile) {
    const turnstile = await verifyTurnstileToken(
      parsed.data.turnstileToken,
      ip === "unknown" ? null : ip,
    );
    if (!turnstile.ok) {
      const status =
        turnstile.code === "not_configured" || turnstile.code === "provider_error"
          ? 503
          : 403;
      return jsonError(status, turnstile.code, turnstile.message);
    }
  }

  const { turnstileToken: _token, website: _honeypot, ...enquiry } = parsed.data;
  void _token;
  void _honeypot;

  const delivery = await deliverEnquiry(enquiry);
  if (!delivery.ok) {
    const status = delivery.code === "email_not_configured" ? 503 : 502;
    return jsonError(status, delivery.code, delivery.message);
  }

  return jsonOk({
    reference: delivery.reference,
    message: "Thank you. Your enquiry has been sent.",
    webhookDelivered: delivery.webhook.delivered,
  });
}
