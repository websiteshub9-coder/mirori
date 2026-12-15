"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils/cn";

const SHOW_AFTER_PX = 420;

/**
 * Floating glassmorphism back-to-top control.
 * Positioned clear of the WhatsApp FAB and safe-area insets.
 */
export function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyReduced = () => setReduced(mq.matches);
    applyReduced();
    mq.addEventListener("change", applyReduced);

    const onScroll = () => {
      setVisible(window.scrollY > SHOW_AFTER_PX);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      mq.removeEventListener("change", applyReduced);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function scrollTop() {
    window.scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    });
  }

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={scrollTop}
      className={cn(
        "mirori-back-to-top pointer-events-auto fixed z-40",
        "right-[max(5.75rem,calc(env(safe-area-inset-right)+5.5rem))] bottom-[max(1.15rem,env(safe-area-inset-bottom))] sm:right-[6.75rem] sm:bottom-7",
        "inline-flex h-11 w-11 items-center justify-center rounded-2xl sm:h-12 sm:w-12",
        "border border-white/45 bg-white/35 text-navy-text shadow-[0_10px_28px_rgba(16,38,75,0.14)]",
        "backdrop-blur-xl backdrop-saturate-150",
        "transition-[opacity,transform,box-shadow,background-color,border-color] duration-300 ease-[var(--motion-ease)]",
        "hover:-translate-y-0.5 hover:border-turquoise/45 hover:bg-white/55 hover:shadow-[0_14px_32px_rgba(16,38,75,0.18)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
        "active:translate-y-0 active:scale-[0.98]",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        visible
          ? "opacity-100 translate-y-0"
          : "pointer-events-none opacity-0 translate-y-2",
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V7" />
        <path d="M6.5 12.5 12 7l5.5 5.5" />
      </svg>
    </button>
  );
}
