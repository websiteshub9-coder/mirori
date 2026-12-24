import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { signWebhook, verifyWebhook } from "@/lib/webhooks/deliver";
import {
  buildEnquiryCreatedEnvelope,
  dispatchEnquiryCreatedWebhook,
  isEnquiryWebhookConfigured,
} from "@/lib/webhooks/dispatch";

const URL_VALUE = "https://hooks.example.test/enquiry/private-path";
const SECRET = "signing-secret-for-tests";
const fetchMock = vi.fn();
const info = vi.spyOn(console, "info").mockImplementation(() => {});
const error = vi.spyOn(console, "error").mockImplementation(() => {});

const payload = {
  reference: "MIR-TEST",
  occurredAt: "2026-01-01T00:00:00.000Z",
  enquiry: {
    name: "Alex Example",
    email: "alex@example.com",
    message: "Private words",
    budgetRange: "500-1000",
    source: "website" as const,
  },
};

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock.mockReset());
  vi.stubEnv("MIRORI_ENQUIRY_WEBHOOK_URL", URL_VALUE);
  vi.stubEnv("MIRORI_WEBHOOK_SECRET", SECRET);
  info.mockClear();
  error.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("webhook configuration", () => {
  it.each([
    ["no address", "", SECRET],
    ["no secret", URL_VALUE, ""],
    ["plain HTTP", "http://hooks.example.test/x", SECRET],
    ["not an address", "hooks", SECRET],
  ])("sends nothing with %s and says so", async (_label, url, secret) => {
    vi.stubEnv("MIRORI_ENQUIRY_WEBHOOK_URL", url);
    vi.stubEnv("MIRORI_WEBHOOK_SECRET", secret);
    expect(isEnquiryWebhookConfigured()).toBe(false);
    expect(await dispatchEnquiryCreatedWebhook(payload)).toMatchObject({
      delivered: false,
      code: "not_configured",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("webhook delivery", () => {
  it("signs a versioned event that the receiver can verify", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    expect(await dispatchEnquiryCreatedWebhook(payload)).toMatchObject({ delivered: true });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe(URL_VALUE);
    const { headers, body } = init as { headers: Record<string, string>; body: string };
    expect(JSON.parse(body)).toMatchObject({ type: "enquiry.created", version: "1" });
    const received = {
      timestamp: headers["X-Mirori-Timestamp"]!,
      signature: headers["X-Mirori-Signature"]!,
      rawBody: body,
      secret: SECRET,
    };
    expect(verifyWebhook(received)).toBe(true);
    expect(verifyWebhook({ ...received, rawBody: `${body} ` })).toBe(false);
    expect(verifyWebhook({ ...received, secret: "wrong" })).toBe(false);
    expect(verifyWebhook({ ...received, timestamp: String(Number(received.timestamp) + 1) })).toBe(false);
    expect(verifyWebhook({ ...received, signature: null })).toBe(false);
  });

  it("refuses an old event, even with a correct signature", () => {
    const timestamp = String(Math.floor(Date.now() / 1000) - 3600);
    const signature = `sha256=${signWebhook(timestamp, "{}", SECRET)}`;
    expect(verifyWebhook({ timestamp, signature, rawBody: "{}", secret: SECRET })).toBe(false);
  });

  it("retries a server error once with the same event ID", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 502 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    expect(await dispatchEnquiryCreatedWebhook(payload)).toMatchObject({ delivered: true });
    const ids = fetchMock.mock.calls.map(([, init]) => init.headers["Idempotency-Key"]);
    expect(ids).toHaveLength(2);
    expect(ids[0]).toBe(ids[1]);
  });

  it("does not repeat a request that was refused", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 400 }));
    expect(await dispatchEnquiryCreatedWebhook(payload)).toMatchObject({ code: "http_error" });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("reports a timeout", async () => {
    fetchMock.mockRejectedValue(new DOMException("slow", "TimeoutError"));
    expect(await dispatchEnquiryCreatedWebhook(payload)).toMatchObject({ code: "timeout" });
  });

  it("never logs the address, the secret or the customer", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 400 }));
    await dispatchEnquiryCreatedWebhook(payload);
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 200 }));
    await dispatchEnquiryCreatedWebhook(payload);
    const logs = JSON.stringify([...info.mock.calls, ...error.mock.calls]);
    expect(logs).toContain("enquiry.created");
    expect(logs).not.toMatch(/hooks\.example|private-path|signing-secret|alex|Private words/i);
  });
});

describe("enquiry.created contents", () => {
  it("sends only what is needed to reply, unless more is asked for", () => {
    const minimal = buildEnquiryCreatedEnvelope(payload);
    expect(minimal.data.enquiry).toEqual({ name: "Alex Example", email: "alex@example.com" });
    vi.stubEnv("MIRORI_ENQUIRY_WEBHOOK_FIELDS", "message, unknownField");
    const extended = buildEnquiryCreatedEnvelope(payload);
    expect(extended.data.enquiry).toMatchObject({ message: "Private words" });
    expect(extended.data.enquiry).not.toHaveProperty("budgetRange");
    expect(extended.id).toBe(minimal.id);
  });
});
