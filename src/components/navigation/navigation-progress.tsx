"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils/cn";

/**
 * Thin top-edge navigation progress indicator.
 * Starts on same-origin link clicks; completes when the pathname/search settles.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [phase, setPhase] = useState<"idle" | "active" | "done">("idle");
  const timerRef = useRef<number | null>(null);
  const routeKey = `${pathname}?${searchParams?.toString() ?? ""}`;
  const pendingRef = useRef(false);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        url.hash
      ) {
        return;
      }

      pendingRef.current = true;
      setPhase("active");
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (!pendingRef.current) return;
    pendingRef.current = false;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    // Complete on the next frame after the route key changes (external system sync).
    timerRef.current = window.setTimeout(() => {
      setPhase("done");
      timerRef.current = window.setTimeout(() => setPhase("idle"), 280);
    }, 40);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [routeKey]);

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] overflow-hidden",
        phase === "idle" ? "opacity-0" : "opacity-100",
      )}
    >
      <div
        className={cn(
          "h-full origin-left bg-gradient-to-r from-turquoise via-aqua to-neon",
          "transition-[transform,opacity] duration-300 ease-[var(--motion-ease)] motion-reduce:transition-none",
          phase === "done"
            ? "scale-x-100 opacity-0"
            : phase === "active"
              ? "scale-x-[0.72] opacity-100"
              : "scale-x-0 opacity-0",
        )}
      />
    </div>
  );
}
