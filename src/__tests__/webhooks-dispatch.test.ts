import { afterEach, describe, expect, it, vi } from "vitest";

import {
  buildEnquiryCreatedEnvelope,
  dispatchEnquiryCreatedWebhook,
  signWebhookPayload,
  verifyWebhookSignature,
} from "@/lib/webhooks/dispatch";

describe("webhook dispatch", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("signs and verifies payloads", () => {
    const body = JSON.stringify({ hello: "world" });
    const signature = signWebhookPayload(body, "secret");
    expect(verifyWebhookSignature(body, `sha256=${signature}`, "secret")).toBe(true);
    expect(verifyWebhookSignature(body, signature, "wrong")).toBe(false);
  });

  it("returns not_configured when URL is missing", async () => {
    delete process.env.MIRORI_ENQUIRY_WEBHOOK_URL;
    const result = await dispatchEnquiryCreatedWebhook({
      reference: "MIR-TEST",
      occurredAt: new Date().toISOString(),
      enquiry: {
        name: "Alex",
        email: "alex@example.com",
        message: "Hello there friend",
        source: "website",
      },
    });
    expect(result.delivered).toBe(false);
    if (!result.delivered) {
      expect(result.code).toBe("not_configured");
    }
  });

  it("handles non-2xx responses", async () => {
    vi.stubEnv("MIRORI_ENQUIRY_WEBHOOK_URL", "https://hooks.example.test/enquiry");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("nope", { status: 500 })),
    );

    const result = await dispatchEnquiryCreatedWebhook({
      reference: "MIR-TEST",
      occurredAt: new Date().toISOString(),
      enquiry: {
        name: "Alex",
        email: "alex@example.com",
        message: "Hello there friend",
        source: "api",
      },
    });

    expect(result.delivered).toBe(false);
    if (!result.delivered) {
      expect(result.code).toBe("http_error");
    }
  });

  it("builds a stable enquiry.created envelope", () => {
    const envelope = buildEnquiryCreatedEnvelope(
      {
        reference: "MIR-1",
        occurredAt: "2026-01-01T00:00:00.000Z",
        enquiry: {
          name: "Alex",
          email: "alex@example.com",
          message: "Hello there friend",
          source: "website",
        },
      },
      "00000000-0000-4000-8000-000000000001",
    );

    expect(envelope.event).toBe("enquiry.created");
    expect(envelope.id).toBe("00000000-0000-4000-8000-000000000001");
    expect(envelope.data.reference).toBe("MIR-1");
  });
});
