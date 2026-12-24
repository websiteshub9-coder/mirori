import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

import { getGaMeasurementId, resolveGaMeasurementId } from "@/lib/analytics";
import {
  acceptAllConsent,
  CONSENT_STORAGE_KEY,
  readStoredConsent,
  rejectNonEssentialConsent,
  writeStoredConsent,
} from "@/lib/analytics/consent";
import {
  __resetAnalyticsForTests,
  cleanPageLocation,
  sanitizeEventParams,
  startAnalytics,
  stopAnalytics,
  trackEvent,
} from "@/lib/analytics/events";

const ID = "G-TEST1234";
const scripts = () => document.querySelectorAll("script[src*='googletagmanager']");
const commands = () => (window.dataLayer ?? []).map((entry) => Array.from(entry as IArguments));

beforeEach(() => {
  window.localStorage.clear();
  window.gtag = undefined;
  window.dataLayer = undefined;
  scripts().forEach((script) => script.remove());
  __resetAnalyticsForTests();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Measurement ID", () => {
  const live = { NODE_ENV: "production", VERCEL_ENV: "production" } as NodeJS.ProcessEnv;

  it.each(["", "UA-12345-1", "G-", "G-ABC<script>", "https://x"])("ignores %j", (value) => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", value);
    expect(getGaMeasurementId()).toBeUndefined();
    expect(resolveGaMeasurementId(live)).toBeNull();
  });

  it("is used on the live site only, unless previews are switched on", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", " g-test1234 ");
    expect(resolveGaMeasurementId(live)).toBe(ID);
    expect(resolveGaMeasurementId({ ...live, VERCEL_ENV: "preview" })).toBeNull();
    expect(resolveGaMeasurementId({ ...live, MIRORI_PREVIEW_MODE: "true" })).toBeNull();
    expect(resolveGaMeasurementId({ ...live, NODE_ENV: "development" })).toBeNull();
    expect(
      resolveGaMeasurementId({
        ...live,
        MIRORI_PREVIEW_MODE: "true",
        MIRORI_ANALYTICS_IN_PREVIEW: "true",
      }),
    ).toBe(ID);
  });
});

describe("stored choice", () => {
  it("has no default and remembers accept, reject and custom choices", () => {
    expect(readStoredConsent()).toBeNull();
    acceptAllConsent();
    expect(readStoredConsent()?.categories).toMatchObject({ analytics: true, marketing: true });
    rejectNonEssentialConsent();
    expect(readStoredConsent()?.categories).toMatchObject({ analytics: false, marketing: false });
    writeStoredConsent({ necessary: true, analytics: true, marketing: false });
    expect(readStoredConsent()?.categories).toMatchObject({ analytics: true, marketing: false });
  });

  it("asks again after a year", () => {
    vi.useFakeTimers();
    acceptAllConsent();
    vi.advanceTimersByTime(364 * 864e5);
    expect(readStoredConsent()).not.toBeNull();
    vi.advanceTimersByTime(2 * 864e5);
    expect(readStoredConsent()).toBeNull();
  });

  it("treats damaged or blocked storage as no consent", () => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, "{oops");
    expect(readStoredConsent()).toBeNull();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => acceptAllConsent()).not.toThrow();
  });
});

describe("Google tag", () => {
  it("sends denied defaults first, then the visitor's choice, and loads one script", () => {
    acceptAllConsent();
    const choice = { necessary: true, analytics: true, marketing: false } as const;
    startAnalytics(ID, choice);
    startAnalytics(ID, choice);
    expect(scripts()).toHaveLength(1);
    // Google ignores plain arrays. Each entry must be a real `arguments` object.
    expect(Object.prototype.toString.call(window.dataLayer![0])).toBe("[object Arguments]");
    const [first, second] = commands();
    expect(first).toEqual([
      "consent",
      "default",
      {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      },
    ]);
    expect(second![2]).toMatchObject({ analytics_storage: "granted", ad_storage: "denied" });
    expect(commands().filter(([name]) => name === "config")).toEqual([
      ["config", ID, { send_page_view: false }],
    ]);
  });

  it("does nothing without analytics consent", () => {
    startAnalytics(ID, { necessary: true, analytics: false, marketing: true });
    trackEvent("phone_click", { area: "footer" });
    expect(scripts()).toHaveLength(0);
    expect(window.dataLayer).toBeUndefined();
  });

  it("stops at once and removes its cookies when consent is withdrawn", () => {
    acceptAllConsent();
    document.cookie = "_ga=GA1.1.1; path=/";
    document.cookie = "_ga_TEST1234=GS1; path=/";
    document.cookie = "keep=1; path=/";
    startAnalytics(ID, { necessary: true, analytics: true, marketing: true });
    stopAnalytics(ID);
    const before = commands().length;
    trackEvent("phone_click", { area: "footer" });
    expect(commands()).toHaveLength(before);
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${ID}`]).toBe(true);
    expect(commands().at(-1)).toMatchObject(["consent", "update", { analytics_storage: "denied" }]);
    expect(document.cookie).toBe("keep=1");
  });
});

describe("personal data", () => {
  it("drops unknown parameters and anything that looks like contact details", () => {
    expect(
      sanitizeEventParams("generate_lead", {
        form: "contact",
        service: "alex@example.com",
        email: "alex@example.com",
        name: "Alex",
        message: "Hello",
      }),
    ).toEqual({ form: "contact" });
    expect(sanitizeEventParams("phone_click", { area: "+44 7700 900123" })).toEqual({});
  });

  it("keeps only marketing tags in the page address", () => {
    expect(
      cleanPageLocation(
        "https://mirori.co.uk/contact?email=a@b.co&service=x&utm_source=news&utm_term=a@b.co&gclid=1234567890#form",
      ),
    ).toBe("https://mirori.co.uk/contact?utm_source=news&gclid=1234567890");
  });
});
