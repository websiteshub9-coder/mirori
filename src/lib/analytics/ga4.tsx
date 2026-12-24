"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { startAnalytics, stopAnalytics, trackPageView } from "@/lib/analytics/events";
import { listenForInteractions, listenForScrollDepth } from "@/lib/analytics/interactions";
import { useStoredConsent } from "@/lib/analytics/use-consent";

/** Lets Next.js put the new page's title in place before it is read. */
const TITLE_SETTLE_MS = 100;

type Props = {
  /** From `resolveGaMeasurementId()`. Null keeps analytics off. */
  measurementId: string | null;
};

/** Runs GA4 only while the visitor accepts analytics, and stops it when they change their mind. */
export function Ga4ConsentLoader({ measurementId }: Props) {
  const pathname = usePathname();
  const consent = useStoredConsent();
  const analytics = Boolean(measurementId && consent?.categories.analytics);
  const marketing = Boolean(consent?.categories.marketing);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!measurementId || !analytics) return;
    startAnalytics(measurementId, { necessary: true, analytics: true, marketing });
  }, [analytics, marketing, measurementId]);

  useEffect(() => {
    if (!measurementId || !analytics) return;
    const stopListening = listenForInteractions();
    return () => {
      stopListening();
      stopAnalytics(measurementId);
      lastPath.current = null;
    };
  }, [analytics, measurementId]);

  useEffect(() => {
    if (!analytics) return;
    const timer = window.setTimeout(() => {
      if (lastPath.current === pathname) return;
      lastPath.current = pathname;
      trackPageView(pathname);
    }, TITLE_SETTLE_MS);
    const stopScroll = listenForScrollDepth(pathname);
    return () => {
      window.clearTimeout(timer);
      stopScroll();
    };
  }, [analytics, pathname]);

  return null;
}
