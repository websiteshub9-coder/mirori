"use client";

import { useEffect, useId, useState } from "react";

import { readStoredConsent } from "@/lib/analytics/consent";
import { cn } from "@/lib/utils/cn";
import type { SiteSettingsContent } from "@/types/content";

type Props = {
  href: string;
  /** Wording from Website settings. Empty fields use the standard text. */
  popup?: SiteSettingsContent["whatsappPopup"];
  label?: string;
  /** Hold the welcome popup back until the cookie banner has been answered. */
  waitForConsent?: boolean;
};

const STORAGE_KEY = "mirori_whatsapp_welcome_dismissed_v1";
const POPUP_DELAY_MS = 2800;

/**
 * Floating WhatsApp shortcut with a dismissible welcome popup.
 * Only render when an approved href is available from site settings.
 */
export function WhatsAppFloat({ href, popup, label = "Chat on WhatsApp", waitForConsent = false }: Props) {
  const titleId = useId();
  const [popupOpen, setPopupOpen] = useState(false);

  const popupEnabled = popup?.enabled !== false;

  useEffect(() => {
    if (!popupEnabled) return;
    let dismissed = false;
    try {
      dismissed = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      dismissed = false;
    }
    if (dismissed) return;

    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setPopupOpen(true), POPUP_DELAY_MS);
    };
    if (!waitForConsent || readStoredConsent()) schedule();
    else window.addEventListener("mirori:consent-changed", schedule, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("mirori:consent-changed", schedule);
    };
  }, [popupEnabled, waitForConsent]);

  function dismissPopup() {
    setPopupOpen(false);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="pointer-events-none fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1.15rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-7">
      {popupOpen ? (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          className="mirori-whatsapp-popup pointer-events-auto absolute right-0 bottom-full mb-4 w-[min(18.5rem,calc(100vw-5.5rem))] rounded-2xl border border-white/10 bg-white p-4 text-navy-text shadow-[0_18px_48px_rgba(16,38,75,0.22)]"
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_20px_rgba(37,211,102,0.35)]">
              <WhatsAppIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p id={titleId} className="font-heading text-lg leading-snug text-navy-text">
                {popup?.title?.trim() || "Planning an event? Let's make it memorable."}
              </p>
              <p className="mt-1.5 font-sans text-sm leading-relaxed text-secondary-text">
                {popup?.message?.trim() ||
                  "Chat with the Mirori team about our photo booths, photography and event equipment."}
              </p>
            </div>
            <button
              type="button"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-secondary-text transition hover:bg-pale-blue hover:text-navy-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              aria-label="Dismiss WhatsApp welcome"
              onClick={dismissPopup}
            >
              <span aria-hidden className="text-xl leading-none">
                ×
              </span>
            </button>
          </div>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-analytics-area="popup"
            onClick={dismissPopup}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 font-sans text-sm font-semibold text-white shadow-[0_10px_24px_rgba(37,211,102,0.35)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
          >
            <WhatsAppIcon className="h-4 w-4" />
            {popup?.buttonLabel?.trim() || "Chat with us on WhatsApp"}
          </a>
        </div>
      ) : null}

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        data-analytics-area="float"
        className={cn(
          "mirori-whatsapp-fab pointer-events-auto relative inline-flex h-[3.65rem] w-[3.65rem] items-center justify-center rounded-full sm:h-16 sm:w-16",
          "bg-[#25D366] text-white",
          "shadow-[0_14px_36px_rgba(37,211,102,0.42),0_4px_12px_rgba(16,38,75,0.12)]",
          "ring-1 ring-white/25",
          "transition-[transform,box-shadow,filter] duration-300 ease-[var(--motion-ease)]",
          "hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(37,211,102,0.48)] hover:brightness-[1.03]",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon",
          "active:translate-y-0 active:scale-[0.98]",
          "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
        )}
      >
        <span aria-hidden className="mirori-whatsapp-halo absolute inset-0 rounded-full" />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.35),transparent_55%)]"
        />
        <WhatsAppIcon className="relative h-8 w-8 sm:h-[2.15rem] sm:w-[2.15rem]" />
      </a>
    </div>
  );
}

function WhatsAppIcon({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cn("fill-current", className)}
      focusable="false"
    >
      <path d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.96.52 3.8 1.44 5.4L2 22l4.92-1.55a9.9 9.9 0 0 0 5.12 1.4h.01c5.46 0 9.89-4.4 9.89-9.82C21.94 6.4 17.5 2 12.04 2zm5.75 13.95c-.24.68-1.4 1.25-1.93 1.33-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.2-4.97-4.4-.14-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.45.27-.29.59-.36.79-.36h.57c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.32-.3.5-.14.17-.3.39-.43.52-.14.14-.29.29-.12.57.16.29.73 1.2 1.56 1.94 1.07.96 1.97 1.26 2.26 1.4.29.14.46.12.63-.07.17-.2.73-.85.93-1.14.2-.29.4-.24.66-.14.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.7-.17 1.38z" />
    </svg>
  );
}
