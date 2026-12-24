import { serviceFromPath, trackEvent } from "@/lib/analytics/events";

/**
 * Site-wide listeners. One click gives at most one event, so components must not
 * report their own link clicks as well.
 */

const WHATSAPP_HOSTS = /(?:^|\.)(?:wa\.me|whatsapp\.com)$/;
const SCROLL_STEPS = [25, 50, 75, 90];

function areaOf(element: Element): string {
  const marked = element.closest<HTMLElement>("[data-analytics-area]");
  if (marked?.dataset.analyticsArea) return marked.dataset.analyticsArea;
  if (element.closest("footer")) return "footer";
  if (element.closest("header")) return "header";
  return "content";
}

export function trackLinkClick(link: HTMLAnchorElement): void {
  const href = link.getAttribute("href");
  if (!href) return;
  const area = areaOf(link);
  if (/^tel:/i.test(href)) return trackEvent("phone_click", { area });
  if (/^mailto:/i.test(href)) return trackEvent("email_click", { area });

  let url: URL;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return;
  }
  if (!/^https?:$/.test(url.protocol)) return;
  if (WHATSAPP_HOSTS.test(url.hostname)) return trackEvent("whatsapp_click", { area });
  if (url.origin !== window.location.origin) {
    return trackEvent("outbound_link_click", { link_domain: url.hostname, area });
  }

  if (area === "header") return trackEvent("primary_navigation_click", { destination: url.pathname });
  if (area === "footer") return trackEvent("footer_navigation_click", { destination: url.pathname });
  if (/^\/contact\/?$/.test(url.pathname)) {
    const service = url.searchParams.get("service") || serviceFromPath(window.location.pathname);
    if (service) trackEvent("service_enquiry_click", { service, area });
  }
}

/** Starts listening. Returns a function that stops it. */
export function listenForInteractions(): () => void {
  const startedForms = new WeakSet<HTMLFormElement>();

  function onClick(event: MouseEvent) {
    if (event.type === "auxclick" && event.button !== 1) return;
    const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
    if (link) trackLinkClick(link);
  }

  function onInput(event: Event) {
    const form = (event.target as Element | null)?.closest?.<HTMLFormElement>(
      "form[data-analytics-form]",
    );
    if (!form || startedForms.has(form)) return;
    startedForms.add(form);
    trackEvent("form_start", { form: form.dataset.analyticsForm });
  }

  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", onClick, true);
  document.addEventListener("input", onInput, true);
  return () => {
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("auxclick", onClick, true);
    document.removeEventListener("input", onInput, true);
  };
}

/** Reports 25, 50, 75 and 90% once each for the current page. */
export function listenForScrollDepth(path: string): () => void {
  const reached = new Set<number>();
  function onScroll() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const percent = (window.scrollY / scrollable) * 100;
    for (const step of SCROLL_STEPS) {
      if (percent < step || reached.has(step)) continue;
      reached.add(step);
      trackEvent("scroll_depth", { percent: step, page_path: path });
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}
