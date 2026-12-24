import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getEmailConfigProblems, isEmailConfigured, parseEmailAddress, sendEmail } from "@/lib/email";
import {
  buildEnquiryConfirmationEmail,
  buildEnquiryNotificationEmail,
} from "@/lib/email/templates";
import { deliverEnquiry } from "@/lib/enquiries/deliver";
import { enquirySchema } from "@/lib/validation/enquiry";

/** Runs the real Resend SDK. Only the network call is stubbed, so nothing is ever sent. */
const fetchMock = vi.fn();
const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});

const API_KEY = "re_unit_test_key_value";
const TO = "inbox@example.com";
const FROM = "Mirori <enquiries@mirori.co.uk>";
const message = { to: TO, from: FROM, subject: "Subject", text: "Text", html: "<p>Html</p>" };

const enquiry = enquirySchema.parse({
  name: "<b>Alex</b> & Co",
  email: "alex@example.com",
  phone: "07700 900123",
  serviceInterest: "360-photo-booth-hire",
  budgetRange: "500-1000",
  eventDate: "2027-02-14",
  eventLocation: "Leeds",
  guestCount: "120",
  message: `<script>alert("x")</script>\nSecond line`,
});
const model = { reference: "MIR-1", enquiry, receivedAt: "2026-07-01T11:05:00.000Z" };

function respond(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status });
}

beforeEach(() => {
  fetchMock.mockReset();
  errorLog.mockClear();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("RESEND_API_KEY", API_KEY);
  vi.stubEnv("ENQUIRY_TO_EMAIL", TO);
  vi.stubEnv("ENQUIRY_FROM_EMAIL", FROM);
  vi.stubEnv("EMAIL_API_KEY", "");
  vi.stubEnv("RESEND_FROM_EMAIL", "");
  vi.stubEnv("MIRORI_ENQUIRY_WEBHOOK_URL", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("enquiry email configuration", () => {
  it("accepts a sender on the verified domain, with or without a display name", () => {
    expect(isEmailConfigured()).toBe(true);
    vi.stubEnv("ENQUIRY_FROM_EMAIL", "enquiries@mirori.co.uk");
    expect(isEmailConfigured()).toBe(true);
  });

  it.each([
    ["RESEND_API_KEY", ""],
    ["ENQUIRY_TO_EMAIL", ""],
    ["ENQUIRY_FROM_EMAIL", ""],
    ["ENQUIRY_TO_EMAIL", "not-an-address"],
    ["ENQUIRY_FROM_EMAIL", "not-an-address"],
    ["ENQUIRY_FROM_EMAIL", "hello@other-domain.example"],
    ["ENQUIRY_FROM_EMAIL", "hello@mirori.co.uk.evil.example"],
  ])("names %s when it is %j, without its value", async (name, value) => {
    vi.stubEnv(name, value);
    const problems = getEmailConfigProblems();
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain(name);
    if (value) expect(problems[0]).not.toContain(value);

    const result = await deliverEnquiry(enquiry);
    expect(result).toMatchObject({ ok: false, code: "email_not_configured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects header injection and address lists", () => {
    expect(parseEmailAddress("a@mirori.co.uk\r\nBcc: b@example.com")).toBeNull();
    expect(parseEmailAddress("a@mirori.co.uk, b@example.com")).toBeNull();
  });
});

describe("sendEmail", () => {
  it("builds the Resend request and returns the message ID", async () => {
    fetchMock.mockResolvedValue(respond(200, { id: "msg_1" }));
    const result = await sendEmail({ ...message, subject: "A\r\nB", replyTo: "alex@example.com" });
    expect(result).toEqual({ sent: true, providerId: "msg_1" });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(new Headers(init.headers).get("authorization")).toBe(`Bearer ${API_KEY}`);
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(init.body))).toMatchObject({
      from: FROM,
      to: [TO],
      subject: "A B",
      text: "Text",
      html: "<p>Html</p>",
      reply_to: "alex@example.com",
    });
  });

  it.each([
    [401, "invalid_api_key"],
    [403, "validation_error"],
    [422, "invalid_from_address"],
    [429, "rate_limit_exceeded"],
    [500, "internal_server_error"],
  ])("reports HTTP %i as a failure after one attempt", async (statusCode, name) => {
    fetchMock.mockResolvedValue(
      respond(statusCode, { statusCode, name, message: `Refused ${TO} ${API_KEY}` }),
    );
    expect(await sendEmail(message)).toMatchObject({ sent: false, code: "provider_error" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("does not treat a response without a message ID as sent", async () => {
    fetchMock.mockResolvedValue(respond(200, {}));
    expect(await sendEmail(message)).toMatchObject({ sent: false });
  });

  it("fails on a network error or timeout without retrying", async () => {
    fetchMock.mockRejectedValue(new DOMException("timed out", "TimeoutError"));
    expect(await sendEmail(message)).toMatchObject({ sent: false, code: "provider_error" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("logs failures without the key, addresses or provider message", async () => {
    fetchMock.mockResolvedValue(
      respond(403, { statusCode: 403, name: "validation_error", message: `Bad ${TO} ${API_KEY}` }),
    );
    await sendEmail(message);
    const logged = JSON.stringify(errorLog.mock.calls);
    expect(logged).toContain("validation_error");
    for (const secret of [API_KEY, TO, "enquiries@mirori.co.uk"]) expect(logged).not.toContain(secret);
  });
});

describe("enquiry email templates", () => {
  const notification = buildEnquiryNotificationEmail(model);
  const confirmation = buildEnquiryConfirmationEmail(model);

  it("escapes visitor input in both HTML emails", () => {
    for (const { html } of [notification, confirmation]) {
      expect(html).not.toContain("<script>");
      expect(html).not.toContain("<b>Alex");
      expect(html).toContain("&lt;script&gt;");
      expect(html).toContain("&lt;b&gt;Alex&lt;/b&gt; &amp; Co");
    }
  });

  it.each(["text", "html"] as const)("includes the enquiry details in the %s version", (format) => {
    for (const value of [
      "MIR-1",
      "alex@example.com",
      "07700 900123",
      "360 Video Booth",
      "£500 – £1,000",
      "14 February 2027",
      "Leeds",
      "120",
      "Second line",
    ]) {
      expect(notification[format]).toContain(value);
    }
  });

  it("shows the submission time in UK local time and says where a reply goes", () => {
    expect(notification.text).toMatch(/Received: 1 July 2026.*12:05/);
    expect(notification.text).toContain("Reply to this email to answer");
  });
});

describe("deliverEnquiry", () => {
  it("sends the enquiry to the configured inbox with the visitor as Reply-To", async () => {
    fetchMock.mockImplementation(async () => respond(200, { id: "msg" }));
    expect(await deliverEnquiry(enquiry)).toMatchObject({ ok: true, acknowledgementSent: true });
    const [first, second] = fetchMock.mock.calls.map(([, init]) => JSON.parse(String(init.body)));
    expect(first).toMatchObject({ to: [TO], reply_to: "alex@example.com" });
    expect(second).toMatchObject({ to: ["alex@example.com"], reply_to: TO });
  });

  it("does not contact the visitor when Resend refuses the enquiry email", async () => {
    fetchMock.mockResolvedValue(respond(500, { statusCode: 500, name: "internal_server_error" }));
    expect(await deliverEnquiry(enquiry)).toMatchObject({ ok: false, code: "email_failed" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
