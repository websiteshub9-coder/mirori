"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const HEADER_OFFSET_PX = 8;

/**
 * Soft hash scrolling with a small offset. Respects prefers-reduced-motion.
 * Does not force global smooth scrolling on the document.
 */
export function HashScroll() {
  const pathname = usePathname();

  useEffect(() => {
    function scrollToHash(hash: string) {
      if (!hash || hash === "#") return;
      const id = decodeURIComponent(hash.replace(/^#/, ""));
      const el = id === "top" ? document.documentElement : document.getElementById(id);
      if (!el) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const top = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET_PX;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
      // Keyboard and screen reader users continue from the section they chose.
      if (el.hasAttribute("tabindex")) el.focus({ preventScroll: true });
    }

    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.includes("#")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname !== window.location.pathname) return;
      if (!url.hash) return;

      event.preventDefault();
      history.pushState(null, "", url.hash);
      scrollToHash(url.hash);
    }

    document.addEventListener("click", onClick);
    if (window.location.hash) {
      requestAnimationFrame(() => scrollToHash(window.location.hash));
    }
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);

  return null;
}
