import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed outgoing webhooks for Zapier, Make, n8n, a CRM or any other HTTPS endpoint.
 * Destinations come from environment variables only, never from a request or from Sanity.
 * The receiver's side is described in docs/integrations/webhooks.md.
 */

export const WEBHOOK_VERSION = "1";
const TIMEOUT_MS = 5_000;
const ATTEMPTS = 2;
const RETRY_DELAY_MS = 500;

export type WebhookEventType = "enquiry.created" | "gallery.published" | "blog.published" | "offer.published";

export type WebhookEnvelope<T = unknown> = {
  id: string;
  type: WebhookEventType;
  version: typeof WEBHOOK_VERSION;
  occurredAt: string;
  data: T;
};

export type WebhookResult =
  | { delivered: true; eventId: string }
  | {
      delivered: false;
      code: "not_configured" | "http_error" | "timeout" | "network_error";
      reason: string;
      eventId?: string;
    };

type Destination = { url: string; secret: string };

export function getWebhookSecret(): string | undefined {
  return (
    process.env.MIRORI_WEBHOOK_SECRET?.trim() || process.env.WEBHOOK_SECRET?.trim() || undefined
  );
}

/** Null unless the address is HTTPS and a signing secret exists. Unsigned events are never sent. */
export function getDestination(url: string | undefined): Destination | null {
  const secret = getWebhookSecret();
  const trimmed = url?.trim();
  if (!trimmed || !secret) return null;
  try {
    return new URL(trimmed).protocol === "https:" ? { url: trimmed, secret } : null;
  } catch {
    return null;
  }
}

/** The timestamp is signed too, so an old request cannot be replayed with a new one. */
export function signWebhook(timestamp: string, rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
}

/** Reference implementation for receivers. Refuses anything older than `toleranceSeconds`. */
export function verifyWebhook(
  input: { timestamp: string | null; signature: string | null; rawBody: string; secret: string },
  toleranceSeconds = 300,
): boolean {
  const { timestamp, signature, rawBody, secret } = input;
  if (!timestamp || !signature || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > toleranceSeconds) return false;
  const provided = Buffer.from(signature.replace(/^sha256=/, ""));
  const expected = Buffer.from(signWebhook(timestamp, rawBody, secret));
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

/** The same subject always gives the same ID, so a receiver can ignore repeats. */
export function createEventId(type: WebhookEventType, subject: string): string {
  return `evt_${createHash("sha256").update(`${type}:${subject}`).digest("hex").slice(0, 32)}`;
}

/** Event type, ID and outcome only: never the address, the secret or the contents. */
function log(event: WebhookEnvelope, outcome: string, attempt: number) {
  const write = outcome === "delivered" ? console.info : console.error;
  write("[webhook]", { type: event.type, id: event.id, outcome, attempt });
}

export async function deliverWebhook(
  destination: Destination | null,
  event: WebhookEnvelope,
): Promise<WebhookResult> {
  if (!destination) {
    return {
      delivered: false,
      code: "not_configured",
      reason: "No HTTPS destination with a signing secret is configured.",
    };
  }

  const rawBody = JSON.stringify(event);
  let failure: WebhookResult & { delivered: false } = {
    delivered: false,
    code: "network_error",
    reason: "Webhook request failed.",
    eventId: event.id,
  };

  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    const timestamp = String(Math.floor(Date.now() / 1000));
    try {
      const response = await fetch(destination.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "Mirori-Website/1.0",
          "Idempotency-Key": event.id,
          "X-Mirori-Event": event.type,
          "X-Mirori-Event-Id": event.id,
          "X-Mirori-Timestamp": timestamp,
          "X-Mirori-Signature": `sha256=${signWebhook(timestamp, rawBody, destination.secret)}`,
        },
        body: rawBody,
        signal: AbortSignal.timeout(TIMEOUT_MS),
        redirect: "error",
        cache: "no-store",
      });
      if (response.ok) {
        log(event, "delivered", attempt);
        return { delivered: true, eventId: event.id };
      }
      failure = {
        delivered: false,
        code: "http_error",
        reason: `Webhook endpoint returned HTTP ${response.status}.`,
        eventId: event.id,
      };
      log(event, `http_${response.status}`, attempt);
      // The receiver understood and refused. Sending the same thing again will not help.
      if (response.status < 500 && response.status !== 429) break;
    } catch (error) {
      const name = (error as { name?: string } | null)?.name ?? "";
      const timedOut = name === "TimeoutError" || name === "AbortError";
      failure = {
        delivered: false,
        code: timedOut ? "timeout" : "network_error",
        reason: timedOut ? "Webhook request timed out." : "Webhook request failed.",
        eventId: event.id,
      };
      log(event, failure.code, attempt);
    }
  }
  return failure;
}
