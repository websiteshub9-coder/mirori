import { NextResponse, type NextRequest } from "next/server";

import { jsonError, jsonOk } from "@/lib/api/responses";
import {
  enquiryFingerprint,
  findRecentEnquiry,
  rememberEnquiry,
  shareInFlight,
} from "@/lib/enquiries/dedupe";
import { deliverEnquiry } from "@/lib/enquiries/deliver";
import {
  DEFAULT_BUDGET_RANGES,
  DEFAULT_DISCOVERY_SOURCES,
  DEFAULT_EVENT_TYPES,
  DEFAULT_HIRE_DURATIONS,
  DEFAULT_SERVICE_INTERESTS,
  mergeOptions,
  optionValues,
} from "@/lib/enquiries/form-options";
import { getClientIp } from "@/lib/security/client-ip";
import { releaseCooldown, startCooldown } from "@/lib/security/rate-limit";
import { verifyTurnstileToken } from "@/lib/security/turnstile";
import {
  createEnquirySchema,
  DEFAULT_ENQUIRY_ALLOWLISTS,
  formatEnquiryZodErrors,
  type EnquiryOptionAllowlists,
} from "@/lib/validation/enquiry";
import { getContactPage } from "@/sanity/lib/content";
import { CANONICAL_SERVICE_SLUGS } from "@/features/services/lib/service-slugs";

export type EnquiryRequestOptions = {
  /** When true, require Turnstile verification (website form). */
  requireTurnstile: boolean;
  /** Pause between sent enquiries, per client IP. In-memory only; see rate-limit.ts. */
  cooldown: { prefix: string; limit: number; windowMs: number };
  /** Default source when body omits it. */
  defaultSource: "website" | "api";
};

/**
 * Shared POST handler body for website and integration enquiry endpoints.
 */
export async function handleEnquiryRequest(
  request: NextRequest,
  options: EnquiryRequestOptions,
) {
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonError(415, "unsupported_media_type", "Send the enquiry as JSON.");
  }

  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > 32_768) {
    return jsonError(413, "payload_too_large", "The enquiry is too large.");
  }

  const ip = getClientIp(request);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "invalid_json", "Request body must be valid JSON.");
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonError(400, "invalid_body", "Request body must be a JSON object.");
  }

  if (JSON.stringify(body).length > 32_768) {
    return jsonError(413, "payload_too_large", "The enquiry is too large.");
  }

  const raw = body as Record<string, unknown>;
  if (typeof raw.website === "string" && raw.website.length > 0) {
    // Honeypot tripped. Never report success: autofill can fill this field for a real visitor.
    return jsonError(
      400,
      "submission_rejected",
      "We could not accept this submission. Please contact Mirori by phone or email instead.",
    );
  }

  // The start time comes from the visitor's clock. A negative gap means that clock runs ahead.
  const elapsed = typeof raw.formStartedAt === "number" ? Date.now() - raw.formStartedAt : null;
  if (elapsed !== null && elapsed >= 0 && elapsed < 1_500) {
    return jsonError(
      400,
      "submitted_too_quickly",
      "That was sent very quickly. Please check your details and send it again.",
    );
  }

  const allowlists = await resolveEnquiryAllowlists();
  const schema = createEnquirySchema(allowlists);

  const parsed = schema.safeParse({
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

  const {
    turnstileToken: _token,
    website: _honeypot,
    formVariant: _variant,
    formStartedAt: _started,
    ...enquiryFields
  } = parsed.data;
  void _token;
  void _honeypot;
  void _variant;
  void _started;

  const enquiry = {
    ...enquiryFields,
    turnstileToken: undefined,
    website: undefined,
    formVariant: undefined,
    formStartedAt: undefined,
  };
  const fingerprint = enquiryFingerprint(enquiry);
  const recent = findRecentEnquiry(fingerprint);
  if (recent) {
    return jsonOk({
      reference: recent.reference,
      duplicate: true,
      acknowledgementSent: recent.acknowledgementSent,
      message: "This enquiry was already received. There is no need to send it again.",
    });
  }

  const { prefix, limit, windowMs } = options.cooldown;
  const cooldownKey = `${prefix}:${ip}`;
  const { result, shared } = await shareInFlight(fingerprint, async () => {
    const cooldown = startCooldown({ key: cooldownKey, limit, windowMs });
    if (!cooldown.allowed) return { cooldown };
    const delivery = await deliverEnquiry(enquiry);
    if (!delivery.ok) releaseCooldown(cooldownKey);
    return { delivery };
  });
  if (result.cooldown) {
    const seconds = result.cooldown.retryAfterSeconds;
    return jsonError(
      429,
      "cooldown",
      `You have just sent an enquiry. Please wait ${seconds} seconds before sending another.`,
      { headers: { "Retry-After": String(seconds) } },
    );
  }
  const { delivery } = result;
  if (!delivery.ok) {
    const status = delivery.code === "email_not_configured" ? 503 : 502;
    return jsonError(status, delivery.code, delivery.message);
  }

  rememberEnquiry(fingerprint, {
    reference: delivery.reference,
    acknowledgementSent: delivery.acknowledgementSent,
  });

  return jsonOk({
    reference: delivery.reference,
    duplicate: shared,
    acknowledgementSent: delivery.acknowledgementSent,
    message: delivery.acknowledgementSent
      ? "Thank you. Your enquiry has been received."
      : "Thank you. Your enquiry has been received. A confirmation email could not be sent just now.",
    webhookDelivered: delivery.webhook.delivered,
  });
}

async function resolveEnquiryAllowlists(): Promise<EnquiryOptionAllowlists> {
  try {
    const page = await getContactPage({ preview: false });
    if (!page) return DEFAULT_ENQUIRY_ALLOWLISTS;

    const eventTypes = mergeOptions(DEFAULT_EVENT_TYPES, page.eventTypeOptions);
    const services = mergeOptions(
      DEFAULT_SERVICE_INTERESTS,
      page.serviceInterestOptions,
    );
    const hireDurations = mergeOptions(
      DEFAULT_HIRE_DURATIONS,
      page.hireDurationOptions,
    );
    const budgetRanges = mergeOptions(
      DEFAULT_BUDGET_RANGES,
      page.budgetRangeOptions,
    );
    const discoverySources = mergeOptions(
      DEFAULT_DISCOVERY_SOURCES,
      page.discoverySourceOptions,
    );

    return {
      eventTypes: optionValues(eventTypes),
      serviceInterests: Array.from(
        new Set([
          ...optionValues(services),
          ...(CANONICAL_SERVICE_SLUGS as readonly string[]),
        ]),
      ),
      hireDurations: optionValues(hireDurations),
      budgetRanges: optionValues(budgetRanges),
      discoverySources: optionValues(discoverySources),
    };
  } catch {
    return DEFAULT_ENQUIRY_ALLOWLISTS;
  }
}
