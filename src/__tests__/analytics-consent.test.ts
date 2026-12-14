import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  acceptAllConsent,
  CONSENT_STORAGE_KEY,
  readStoredConsent,
  rejectNonEssentialConsent,
} from "@/lib/analytics/consent";
import { trackEvent } from "@/lib/analytics/events";

describe("cookie consent + analytics gating", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.gtag = undefined;
    window.dataLayer = [];
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "G-TEST123");
  });

  it("does not treat missing consent as analytics allowed", () => {
    expect(readStoredConsent()).toBeNull();
  });

  it("persists accept-all and reject preferences", () => {
    acceptAllConsent();
    expect(readStoredConsent()?.categories.analytics).toBe(true);
    rejectNonEssentialConsent();
    expect(readStoredConsent()?.categories.analytics).toBe(false);
    expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBeTruthy();
  });

  it("does not fire events without consent", () => {
    const gtag = vi.fn();
    window.gtag = gtag;
    trackEvent("enquiry_submit_success", { has_service: true });
    expect(gtag).not.toHaveBeenCalled();
  });

  it("fires events after analytics consent and strips PII keys", () => {
    acceptAllConsent();
    const gtag = vi.fn();
    window.gtag = gtag;
    trackEvent("enquiry_submit_success", {
      has_service: true,
      email: "should-not-send@example.com",
    });
    expect(gtag).toHaveBeenCalledOnce();
    const params = gtag.mock.calls[0]?.[2] as Record<string, unknown>;
    expect(params.email).toBeUndefined();
    expect(params.has_service).toBe(true);
  });

  it("stops events when consent is rejected", () => {
    acceptAllConsent();
    const gtag = vi.fn();
    window.gtag = gtag;
    rejectNonEssentialConsent();
    trackEvent("whatsapp_click", { location: "float" });
    expect(gtag).not.toHaveBeenCalled();
  });
});
