/**
 * Outbound webhook dispatcher for approved integrations (Zapier / Make / n8n / CRM).
 *
 * Destinations are server-configured only — never accept webhook URLs from clients.
 * Delivery is best-effort (single attempt with timeout). Durable retries require
 * queue infrastructure that is not provisioned in this phase.
 */

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

import type { EnquiryInput } from "@/lib/validation/enquiry";

export type WebhookEvent = "enquiry.created";

export type EnquiryCreatedPayload = {
  reference: string;
  occurredAt: string;
  enquiry: {
    name: string;
    firstName?: string;
    lastName?: string;
    email: string;
    phone?: string;
    eventDate?: string;
    eventType?: string;
    eventLocation?: string;
    venueName?: string;
    guestCount?: number;
    serviceInterest?: string;
    hireDuration?: string;
    budgetRange?: string;
    discoverySource?: string;
    equipmentSlug?: string;
    message: string;
    privacyConsent?: boolean;
    privacyConsentAt?: string;
    source: EnquiryInput["source"];
  };
};

export type WebhookEnvelope<T = unknown> = {
  id: string;
  event: WebhookEvent;
  occurredAt: string;
  data: T;
};

export type WebhookDispatchResult =
  | { delivered: true; eventId: string }
  | {
      delivered: false;
      reason: string;
      code: "not_configured" | "http_error" | "timeout" | "network_error";
      eventId?: string;
    };

export function getEnquiryWebhookUrl(): string | undefined {
  return process.env.MIRORI_ENQUIRY_WEBHOOK_URL?.trim() || undefined;
}

export function getWebhookSecret(): string | undefined {
  return (
    process.env.MIRORI_WEBHOOK_SECRET?.trim() ||
    process.env.WEBHOOK_SECRET?.trim() ||
    undefined
  );
}

export function isEnquiryWebhookConfigured(): boolean {
  return Boolean(getEnquiryWebhookUrl());
}

export function signWebhookPayload(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

export function verifyWebhookSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secret: string,
): boolean {
  if (!signatureHeader) return false;
  const provided = signatureHeader.replace(/^sha256=/i, "").trim();
  const expected = signWebhookPayload(rawBody, secret);
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function buildEnquiryCreatedEnvelope(
  data: EnquiryCreatedPayload,
  eventId: string = randomUUID(),
): WebhookEnvelope<EnquiryCreatedPayload> {
  return {
    id: eventId,
    event: "enquiry.created",
    occurredAt: data.occurredAt,
    data,
  };
}

/**
 * Dispatch an enquiry.created webhook when MIRORI_ENQUIRY_WEBHOOK_URL is set.
 * Optional signing via MIRORI_WEBHOOK_SECRET (header: X-Mirori-Signature).
 */
export async function dispatchEnquiryCreatedWebhook(
  data: EnquiryCreatedPayload,
): Promise<WebhookDispatchResult> {
  const url = getEnquiryWebhookUrl();
  if (!url) {
    return {
      delivered: false,
      code: "not_configured",
      reason: "Enquiry webhook URL is not configured.",
    };
  }

  const envelope = buildEnquiryCreatedEnvelope(data);
  const rawBody = JSON.stringify(envelope);
  const secret = getWebhookSecret();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": "Mirori-Website/1.0",
    "X-Mirori-Event": envelope.event,
    "X-Mirori-Event-Id": envelope.id,
    "X-Mirori-Delivery": "sync",
  };

  if (secret) {
    headers["X-Mirori-Signature"] = `sha256=${signWebhookPayload(rawBody, secret)}`;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: rawBody,
      signal: AbortSignal.timeout(8_000),
      redirect: "error",
    });

    if (!response.ok) {
      return {
        delivered: false,
        code: "http_error",
        reason: `Webhook endpoint returned HTTP ${response.status}.`,
        eventId: envelope.id,
      };
    }

    return { delivered: true, eventId: envelope.id };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      return {
        delivered: false,
        code: "timeout",
        reason: "Webhook request timed out.",
        eventId: envelope.id,
      };
    }
    return {
      delivered: false,
      code: "network_error",
      reason: "Webhook request failed.",
      eventId: envelope.id,
    };
  }
}

/** @deprecated Use dispatchEnquiryCreatedWebhook — kept for call-site clarity during migration. */
export async function dispatchWebhook(payload: {
  event: string;
  occurredAt: string;
  data: Record<string, unknown>;
}): Promise<{ delivered: false; reason: string }> {
  void payload;
  return {
    delivered: false,
    reason: "Use dispatchEnquiryCreatedWebhook for enquiry events.",
  };
}
