import { getGaMeasurementId } from "@/lib/analytics/index";
import { readStoredConsent } from "@/lib/analytics/consent";

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

export type AnalyticsEventName =
  | "page_view"
  | "enquiry_submit_success"
  | "whatsapp_click"
  | "telephone_click";

function canTrack(): boolean {
  if (typeof window === "undefined") return false;
  if (!getGaMeasurementId()) return false;
  const consent = readStoredConsent();
  return Boolean(consent?.categories.analytics);
}

/**
 * Fire a GA4 event only when analytics consent is granted.
 * Never pass names, emails, phones, or message bodies.
 */
export function trackEvent(
  name: AnalyticsEventName,
  params?: Record<string, string | number | boolean | undefined>,
): void {
  if (!canTrack() || typeof window.gtag !== "function") return;

  const safe: Record<string, string | number | boolean> = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) continue;
      // Belt-and-braces: block obvious PII keys
      if (/email|phone|name|message|address/i.test(key)) continue;
      safe[key] = value;
    }
  }

  window.gtag("event", name, safe);
}

export function trackPageView(path: string): void {
  if (!canTrack() || typeof window.gtag !== "function") return;
  const id = getGaMeasurementId();
  if (!id) return;
  window.gtag("event", "page_view", {
    page_path: path,
    send_to: id,
  });
}
