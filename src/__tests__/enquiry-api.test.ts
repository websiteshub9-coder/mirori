import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sendEmail = vi.fn();
const dispatchEnquiryCreatedWebhook = vi.fn();

vi.mock("@/lib/email", async () => {
  const actual = await vi.importActual<typeof import("@/lib/email")>("@/lib/email");
  return {
    ...actual,
    sendEmail: (...args: unknown[]) => sendEmail(...args),
    isEmailConfigured: () =>
      Boolean(
        process.env.RESEND_API_KEY &&
          process.env.ENQUIRY_TO_EMAIL &&
          process.env.ENQUIRY_FROM_EMAIL,
      ),
    getEnquiryToEmail: () => process.env.ENQUIRY_TO_EMAIL,
    getEnquiryFromEmail: () => process.env.ENQUIRY_FROM_EMAIL,
  };
});

vi.mock("@/lib/webhooks/dispatch", async () => {
  const actual = await vi.importActual<typeof import("@/lib/webhooks/dispatch")>(
    "@/lib/webhooks/dispatch",
  );
  return {
    ...actual,
    dispatchEnquiryCreatedWebhook: (...args: unknown[]) =>
      dispatchEnquiryCreatedWebhook(...args),
  };
});

vi.mock("@/lib/security/turnstile", () => ({
  verifyTurnstileToken: vi.fn(async (token?: string | null) => {
    if (process.env.NODE_ENV !== "production" && !process.env.TURNSTILE_SECRET_KEY) {
      return { ok: true };
    }
    if (!token) {
      return { ok: false, code: "missing_token", message: "Missing token" };
    }
    if (token === "bad") {
      return { ok: false, code: "invalid_token", message: "Invalid token" };
    }
    return { ok: true };
  }),
  isTurnstileConfigured: () => Boolean(process.env.TURNSTILE_SECRET_KEY),
  isTurnstileDevBypassAllowed: () =>
    process.env.NODE_ENV !== "production" && !process.env.TURNSTILE_SECRET_KEY,
  getTurnstileSiteKey: () => process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  getTurnstileSecretKey: () => process.env.TURNSTILE_SECRET_KEY,
}));

import { POST as postEnquiry } from "@/app/api/enquiries/route";
import { POST as postIntegrationEnquiry } from "@/app/api/integrations/enquiries/route";
import { __resetEnquiryDedupeForTests } from "@/lib/enquiries/dedupe";
import { __resetMemoryRateLimitStoreForTests } from "@/lib/security/rate-limit";

function jsonRequest(url: string, body: unknown, headers?: HeadersInit) {
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(headers || {}),
    },
    body: JSON.stringify(body),
  }) as unknown as import("next/server").NextRequest;
}

const validBody = {
  name: "Alex Example",
  email: "alex@example.com",
  message: "Looking for a 360 booth for a wedding in London.",
  serviceInterest: "360-photo-booth-hire",
  turnstileToken: "ok-token",
};

describe("enquiry APIs", () => {
  beforeEach(() => {
    __resetMemoryRateLimitStoreForTests();
    __resetEnquiryDedupeForTests();
    sendEmail.mockReset();
    dispatchEnquiryCreatedWebhook.mockReset();
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("ENQUIRY_TO_EMAIL", "team@example.com");
    vi.stubEnv("ENQUIRY_FROM_EMAIL", "noreply@mirori.co.uk");
    delete process.env.TURNSTILE_SECRET_KEY;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    sendEmail.mockResolvedValue({ sent: true, providerId: "email_1" });
    dispatchEnquiryCreatedWebhook.mockResolvedValue({
      delivered: false,
      code: "not_configured",
      reason: "not configured",
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("delivers a valid website enquiry", async () => {
    const response = await postEnquiry(jsonRequest("http://localhost/api/enquiries", validBody));
    const json = await response.json();
    expect(response.status).toBe(200);
    expect(json.ok).toBe(true);
    expect(json.data.reference).toMatch(/^MIR-/);
    expect(sendEmail).toHaveBeenCalled();
  });

  it("rejects invalid JSON", async () => {
    const request = new Request("http://localhost/api/enquiries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{not-json",
    }) as unknown as import("next/server").NextRequest;
    const response = await postEnquiry(request);
    expect(response.status).toBe(400);
  });

  it("rejects missing required fields", async () => {
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", { name: "A" }),
    );
    expect(response.status).toBe(422);
  });

  it("rejects invalid email", async () => {
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", {
        ...validBody,
        email: "bad",
      }),
    );
    expect(response.status).toBe(422);
  });

  it("rejects invalid service", async () => {
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", {
        ...validBody,
        serviceInterest: "not-a-service",
      }),
    );
    expect(response.status).toBe(422);
  });

  it("rejects oversized message", async () => {
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", {
        ...validBody,
        message: "m".repeat(5001),
      }),
    );
    expect(response.status).toBe(422);
  });

  it("rejects spam verification failure", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", {
        ...validBody,
        turnstileToken: "bad",
      }),
    );
    expect(response.status).toBe(403);
  });

  it("returns 502 when email provider fails", async () => {
    sendEmail.mockResolvedValueOnce({
      sent: false,
      code: "provider_error",
      reason: "boom",
    });
    const response = await postEnquiry(jsonRequest("http://localhost/api/enquiries", validBody));
    expect(response.status).toBe(502);
    const json = await response.json();
    expect(json.ok).toBe(false);
  });

  it("succeeds when email works but webhook fails", async () => {
    dispatchEnquiryCreatedWebhook.mockResolvedValueOnce({
      delivered: false,
      code: "http_error",
      reason: "500",
      eventId: "evt_1",
    });
    const response = await postEnquiry(jsonRequest("http://localhost/api/enquiries", validBody));
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.data.webhookDelivered).toBe(false);
  });

  it("rate-limits repeated website submissions", async () => {
    for (let i = 0; i < 8; i += 1) {
      const response = await postEnquiry(
        jsonRequest("http://localhost/api/enquiries", {
          ...validBody,
          message: `${validBody.message} Note ${i}.`,
        }),
      );
      expect(response.status).toBe(200);
    }
    const blocked = await postEnquiry(jsonRequest("http://localhost/api/enquiries", validBody));
    expect(blocked.status).toBe(429);
  });

  it("rejects integration calls without API key", async () => {
    vi.stubEnv("MIRORI_INTEGRATION_API_KEY", "integration-secret");
    const response = await postIntegrationEnquiry(
      jsonRequest("http://localhost/api/integrations/enquiries", validBody),
    );
    expect(response.status).toBe(401);
  });

  it("rejects invalid integration API key", async () => {
    vi.stubEnv("MIRORI_INTEGRATION_API_KEY", "integration-secret");
    const response = await postIntegrationEnquiry(
      jsonRequest("http://localhost/api/integrations/enquiries", validBody, {
        authorization: "Bearer wrong",
      }),
    );
    expect(response.status).toBe(401);
  });

  it("rejects a non-JSON content type", async () => {
    const request = new Request("http://localhost/api/enquiries", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "hello",
    }) as unknown as import("next/server").NextRequest;
    const response = await postEnquiry(request);
    expect(response.status).toBe(415);
  });

  it("rejects an oversized payload", async () => {
    const request = new Request("http://localhost/api/enquiries", {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": "40000" },
      body: JSON.stringify(validBody),
    }) as unknown as import("next/server").NextRequest;
    const response = await postEnquiry(request);
    expect(response.status).toBe(413);
  });

  it("rejects an impossible event date", async () => {
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", { ...validBody, eventDate: "2024-02-31" }),
    );
    expect(response.status).toBe(422);
  });

  it("does not send a second email for the same enquiry", async () => {
    const first = await postEnquiry(jsonRequest("http://localhost/api/enquiries", validBody));
    const second = await postEnquiry(jsonRequest("http://localhost/api/enquiries", validBody));
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    const json = await second.json();
    expect(json.data.duplicate).toBe(true);
    expect(sendEmail).toHaveBeenCalledTimes(2);
  });

  it("accepts the enquiry when only the confirmation email fails", async () => {
    sendEmail
      .mockResolvedValueOnce({ sent: true, providerId: "notify_1" })
      .mockResolvedValueOnce({ sent: false, code: "provider_error", reason: "ack" });
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", {
        ...validBody,
        message: "A different enquiry so it is not treated as a duplicate.",
      }),
    );
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.data.acknowledgementSent).toBe(false);
  });

  it("rejects header injection in the email address", async () => {
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", {
        ...validBody,
        email: "alex@example.com\r\nBcc: evil@example.com",
      }),
    );
    expect(response.status).toBe(422);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("sends once when identical requests arrive together", async () => {
    sendEmail.mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ sent: true, providerId: "e" }), 20)),
    );
    const responses = await Promise.all(
      [1, 2, 3].map(() => postEnquiry(jsonRequest("http://localhost/api/enquiries", validBody))),
    );
    const bodies = await Promise.all(responses.map((response) => response.json()));
    expect(new Set(bodies.map((body) => body.data.reference)).size).toBe(1);
    // One enquiry email and one acknowledgement.
    expect(sendEmail).toHaveBeenCalledTimes(2);
  });

  it("delivers a resend that corrects the phone number", async () => {
    const url = "http://localhost/api/enquiries";
    await postEnquiry(jsonRequest(url, { ...validBody, phone: "07700 900123" }));
    const corrected = await postEnquiry(jsonRequest(url, { ...validBody, phone: "07700 900124" }));
    expect((await corrected.json()).data.duplicate).toBe(false);
    expect(sendEmail).toHaveBeenCalledTimes(4);
  });

  it("lets the visitor retry after a failed send", async () => {
    sendEmail.mockResolvedValueOnce({ sent: false, code: "provider_error", reason: "boom" });
    const url = "http://localhost/api/enquiries";
    expect((await postEnquiry(jsonRequest(url, validBody))).status).toBe(502);
    const retry = await postEnquiry(jsonRequest(url, validBody));
    expect(retry.status).toBe(200);
    expect((await retry.json()).data.duplicate).toBe(false);
  });

  it.each([
    ["a filled honeypot", { website: "spam" }],
    ["an instant submission", { formStartedAt: 0 }],
  ])("never reports success for %s", async (_label, extra) => {
    if ("formStartedAt" in extra) extra.formStartedAt = Date.now();
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", { ...validBody, ...extra }),
    );
    expect(response.status).toBe(400);
    expect((await response.json()).ok).toBe(false);
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("delivers when the visitor's clock runs ahead of the server", async () => {
    const response = await postEnquiry(
      jsonRequest("http://localhost/api/enquiries", {
        ...validBody,
        formStartedAt: Date.now() + 5 * 60 * 1000,
      }),
    );
    expect(response.status).toBe(200);
    expect(sendEmail).toHaveBeenCalled();
  });

  it("accepts a valid integration API key", async () => {
    vi.stubEnv("MIRORI_INTEGRATION_API_KEY", "integration-secret");
    const response = await postIntegrationEnquiry(
      jsonRequest("http://localhost/api/integrations/enquiries", validBody, {
        authorization: "Bearer integration-secret",
      }),
    );
    expect(response.status).toBe(200);
  });
});
