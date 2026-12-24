import { readStoredConsent, type ConsentCategories } from "@/lib/analytics/consent";

/**
 * The one place that talks to Google Analytics.
 *
 * "Basic" consent mode: nothing is requested from Google before analytics is accepted, and
 * nothing is sent after it is withdrawn, not even cookieless pings.
 */

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

/**
 * Every event and the only parameters it may carry. Anything else is dropped, so a form
 * field or a customer's name cannot be sent by accident.
 */
const EVENT_PARAMS = {
  page_view: ["page_location", "page_path", "page_title"],
  service_page_view: ["service"],
  scroll_depth: ["percent", "page_path"],
  outbound_link_click: ["link_domain", "area"],
  phone_click: ["area"],
  whatsapp_click: ["area"],
  email_click: ["area"],
  primary_navigation_click: ["destination"],
  footer_navigation_click: ["destination"],
  service_enquiry_click: ["service", "area"],
  form_start: ["form"],
  form_submit: ["form"],
  generate_lead: ["form", "service", "has_equipment"],
  gallery_item_open: ["item_id"],
  gallery_item_view: ["item_id"],
  gallery_navigation: ["direction"],
} as const satisfies Record<string, readonly string[]>;

export type AnalyticsEventName = keyof typeof EVENT_PARAMS;
type EventParams = Record<string, string | number | boolean | null | undefined>;

/** An email address, or enough digits to be a phone number. */
const PERSONAL_DATA = /@|(?:\d[\s().+-]*){7,}/;
const MAX_VALUE_LENGTH = 100;
/** Marketing tags only. Other query values never leave the website. */
const KEPT_QUERY = /^(?:utm_[a-z_]+|gclid|gbraid|wbraid)$/;

let activeId: string | null = null;

export function sanitizeEventParams(name: AnalyticsEventName, params: EventParams = {}) {
  const allowed: readonly string[] = EVENT_PARAMS[name];
  const safe: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || !allowed.includes(key)) continue;
    if (typeof value === "string") {
      // Cleaned by cleanPageLocation, and Sanity document IDs may hold long runs of digits.
      const checked = key !== "page_location" && key !== "item_id";
      if (checked && PERSONAL_DATA.test(value)) continue;
      safe[key] = checked ? value.slice(0, MAX_VALUE_LENGTH) : value;
    } else {
      safe[key] = value;
    }
  }
  return safe;
}

/** The page address without its hash and without any query value except marketing tags. */
export function cleanPageLocation(href: string): string {
  const url = new URL(href);
  url.hash = "";
  for (const [key, value] of [...url.searchParams]) {
    // Click IDs are long random strings, so only the readable tags are checked.
    const personal = key.startsWith("utm_") && PERSONAL_DATA.test(value);
    if (!KEPT_QUERY.test(key) || personal) url.searchParams.delete(key);
  }
  return url.toString();
}

/**
 * The previous page, which Google otherwise reads in full from `document.referrer`.
 * For another website only its name is kept: its paths can hold names or reset links too.
 */
export function cleanReferrer(referrer: string): string {
  const url = new URL(referrer);
  if (url.origin === window.location.origin) return cleanPageLocation(referrer);
  return `${url.protocol}//${url.host}/`;
}

function consentSignals(categories: ConsentCategories) {
  const marketing = categories.marketing ? "granted" : "denied";
  return {
    analytics_storage: categories.analytics ? "granted" : "denied",
    ad_storage: marketing,
    ad_user_data: marketing,
    ad_personalization: marketing,
  };
}

function setDisabled(id: string, disabled: boolean) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${id}`] = disabled;
}

/** Loads GA4 once, or resumes it after consent was given again. */
export function startAnalytics(id: string, categories: ConsentCategories): void {
  if (!categories.analytics) return;
  setDisabled(id, false);

  if (!window.gtag) {
    window.dataLayer = window.dataLayer ?? [];
    // Google's script only recognises the `arguments` object here. An array is ignored.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("consent", "update", consentSignals(categories));
    window.gtag("js", new Date());
    // Before any event: scrolling or a click can come ahead of the first page view.
    window.gtag("set", {
      page_location: cleanPageLocation(window.location.href),
      ...(document.referrer ? { page_referrer: cleanReferrer(document.referrer) } : {}),
    });
    window.gtag("config", id, { send_page_view: false });
  } else {
    window.gtag("consent", "update", consentSignals(categories));
  }

  if (!document.querySelector("script[data-mirori-ga4]")) {
    const script = document.createElement("script");
    script.async = true;
    script.dataset.miroriGa4 = id;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  }
  activeId = id;
}

/** Stops all tracking at once and removes the Analytics cookies. */
export function stopAnalytics(id: string): void {
  activeId = null;
  // First, so that the consent update below cannot send a cookieless ping.
  setDisabled(id, true);
  window.gtag?.("consent", "update", consentSignals({ necessary: true, analytics: false, marketing: false }));
  deleteAnalyticsCookies();
}

function deleteAnalyticsCookies() {
  const host = window.location.hostname;
  const parts = host.split(".");
  const domains = ["", ...parts.map((_, index) => `; domain=.${parts.slice(index).join(".")}`)];
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0]?.trim();
    if (!name || !/^_ga(?:_|$)/.test(name)) continue;
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

function canTrack(): boolean {
  return Boolean(
    typeof window !== "undefined" &&
      activeId &&
      typeof window.gtag === "function" &&
      readStoredConsent()?.categories.analytics,
  );
}

/** Sends one event, only while analytics consent is granted. Never pass personal data. */
export function trackEvent(name: AnalyticsEventName, params?: EventParams): void {
  if (!canTrack()) return;
  window.gtag!("event", name, sanitizeEventParams(name, params));
}

const SERVICE_PATH = /^\/experiences\/([a-z0-9-]+)\/?$/;

export function serviceFromPath(path: string): string | undefined {
  return SERVICE_PATH.exec(path)?.[1];
}

export function trackPageView(path: string): void {
  if (!canTrack()) return;
  const page = {
    page_location: cleanPageLocation(window.location.href),
    page_path: path,
    page_title: document.title,
  };
  // Applies to every later event too, so none of them carries the raw address.
  window.gtag!("set", { page_location: page.page_location, page_title: page.page_title });
  trackEvent("page_view", page);
  const service = serviceFromPath(path);
  if (service) trackEvent("service_page_view", { service });
}

export function __resetAnalyticsForTests(): void {
  activeId = null;
}
