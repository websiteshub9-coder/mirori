"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { useStoredConsent } from "@/lib/analytics/use-consent";
import { trackPageView } from "@/lib/analytics/events";
import { getGaMeasurementId } from "@/lib/analytics/index";

/**
 * Loads GA4 only after analytics consent. Handles App Router navigations
 * without duplicate initial page_view events.
 */
export function Ga4ConsentLoader() {
  const measurementId = getGaMeasurementId();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const consent = useStoredConsent();
  const scriptReadyRef = useRef(false);
  const lastTrackedPath = useRef<string | null>(null);
  const analyticsAllowed = Boolean(consent?.categories.analytics && measurementId);

  useEffect(() => {
    if (!analyticsAllowed || !measurementId) {
      scriptReadyRef.current = false;
      return;
    }

    if (typeof window.gtag === "function") {
      scriptReadyRef.current = true;
      return;
    }

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      send_page_view: false,
      anonymize_ip: true,
    });

    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-mirori-ga4="${measurementId}"]`,
    );
    if (existing) {
      scriptReadyRef.current = true;
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.dataset.miroriGa4 = measurementId;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.onload = () => {
      scriptReadyRef.current = true;
    };
    document.head.appendChild(script);
  }, [analyticsAllowed, measurementId]);

  useEffect(() => {
    if (!analyticsAllowed || !measurementId) return;

    const qs = searchParams?.toString();
    const path = qs ? `${pathname}?${qs}` : pathname;
    if (lastTrackedPath.current === path) return;

    // Wait briefly for script readiness without forcing re-renders.
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (typeof window.gtag !== "function" && attempts < 20) return;
      window.clearInterval(timer);
      if (typeof window.gtag !== "function") return;
      if (lastTrackedPath.current === path) return;
      lastTrackedPath.current = path;
      trackPageView(path);
    }, 50);

    return () => window.clearInterval(timer);
  }, [analyticsAllowed, measurementId, pathname, searchParams]);

  return null;
}
