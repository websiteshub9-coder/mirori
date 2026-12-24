"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { proposedRoutes } from "@/config/routes";
import {
  acceptAllConsent,
  DEFAULT_CONSENT,
  readStoredConsent,
  rejectNonEssentialConsent,
  writeStoredConsent,
  type ConsentCategories,
} from "@/lib/analytics/consent";
import { useConsentHydrated, useStoredConsent } from "@/lib/analytics/use-consent";

export type CookieConsentCopy = {
  enabled?: boolean | null;
  title?: string | null;
  message?: string | null;
  acceptLabel?: string | null;
  declineLabel?: string | null;
  manageLabel?: string | null;
  policyLink?: { label?: string | null } | null;
  privacyLinkLabel?: string | null;
  preferencesTitle?: string | null;
  necessaryDescription?: string | null;
  analyticsDescription?: string | null;
  marketingDescription?: string | null;
  saveLabel?: string | null;
};

/** Text from Sanity, or the built-in wording when a field is empty. */
function text(value: string | null | undefined, fallback: string): string {
  return value?.trim() || fallback;
}

type Props = {
  copy?: CookieConsentCopy | null;
};

export function CookieConsentBanner({ copy }: Props) {
  const titleId = useId();
  const consent = useStoredConsent();
  const hydrated = useConsentHydrated();
  const [manageOpen, setManageOpen] = useState(false);
  const [draft, setDraft] = useState<ConsentCategories>(DEFAULT_CONSENT);

  const panel = useRef<HTMLDivElement>(null);
  const openedByVisitor = useRef(false);

  const enabled = copy?.enabled !== false;

  useEffect(() => {
    function onOpenPreferences() {
      setDraft(readStoredConsent()?.categories ?? DEFAULT_CONSENT);
      setManageOpen(true);
      openedByVisitor.current = true;
    }
    window.addEventListener("mirori:open-cookie-preferences", onOpenPreferences);
    return () => {
      window.removeEventListener("mirori:open-cookie-preferences", onOpenPreferences);
    };
  }, []);

  useEffect(() => {
    // The button that opens this can be far away in the page, so keyboard focus comes along.
    if (!manageOpen || !openedByVisitor.current) return;
    openedByVisitor.current = false;
    panel.current?.focus({ preventScroll: true });
  }, [manageOpen]);

  if (!enabled || !hydrated) return null;

  const showBanner = !consent || manageOpen;
  if (!showBanner) return null;

  const title = manageOpen
    ? text(copy?.preferencesTitle, "Cookie preferences")
    : text(copy?.title, "Cookies & privacy");
  const message = text(
    copy?.message,
    "We use necessary cookies to run the site. Optional analytics cookies help us improve Mirori — only with your consent.",
  );
  const acceptLabel = text(copy?.acceptLabel, "Accept all");
  const declineLabel = text(copy?.declineLabel, "Reject non-essential");
  const policyLinks = [
    { href: proposedRoutes.cookies, label: text(copy?.policyLink?.label, "Cookie Policy") },
    { href: proposedRoutes.privacy, label: text(copy?.privacyLinkLabel, "Privacy Policy") },
  ];

  function persist(next: ConsentCategories) {
    writeStoredConsent(next);
    setDraft(next);
    setManageOpen(false);
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 max-h-dvh overflow-y-auto p-4 outline-none sm:p-6"
      ref={panel}
      role="dialog"
      tabIndex={-1}
      aria-labelledby={titleId}
    >
      <div className="mx-auto max-w-3xl rounded-[1.1rem] border border-subtle-border bg-white p-5 text-navy-text shadow-[var(--shadow-elevated)] sm:p-6">
        <h2 id={titleId} className="font-heading text-xl text-navy-text sm:text-2xl">
          {title}
        </h2>
        <p className="mt-3 font-sans text-sm leading-relaxed text-secondary-text">{message}</p>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-sans text-xs">
          {policyLinks.map((link) => (
            <Link
              key={link.href}
              className="font-medium text-neon underline underline-offset-2 hover:text-navy-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              href={link.href}
            >
              {link.label}
            </Link>
          ))}
        </p>

        {manageOpen ? (
          <div className="mt-5 space-y-3 rounded-lg border border-subtle-border bg-pale-blue/70 p-4">
            <PreferenceRow
              label="Necessary"
              description={text(
                copy?.necessaryDescription,
                "Required for security, form delivery, and basic site function.",
              )}
              checked
              disabled
            />
            <PreferenceRow
              label="Analytics"
              description={text(
                copy?.analyticsDescription,
                "Google Analytics, so we can see which pages are useful. Off unless you turn it on.",
              )}
              checked={draft.analytics}
              onChange={(analytics) => setDraft((prev) => ({ ...prev, analytics }))}
            />
            <PreferenceRow
              label="Marketing"
              description={text(
                copy?.marketingDescription,
                "Advertising measurement. Mirori does not use any marketing cookies at the moment.",
              )}
              checked={draft.marketing}
              onChange={(marketing) => setDraft((prev) => ({ ...prev, marketing }))}
            />
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-full bg-cta-gradient px-5 font-sans text-sm font-semibold text-navy-950 shadow-[0_10px_24px_rgba(70,101,240,0.22)] transition hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
                onClick={() => persist(draft)}
              >
                {text(copy?.saveLabel, "Save preferences")}
              </button>
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-full border border-subtle-border bg-white px-5 font-sans text-sm font-medium text-navy-text transition hover:border-neon/40 hover:text-neon focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
                onClick={() => setManageOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className="inline-flex min-h-11 min-w-[8.5rem] flex-1 items-center justify-center rounded-full border border-navy-text bg-navy-text px-5 font-sans text-sm font-semibold text-white transition hover:bg-navy-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon sm:flex-none"
              onClick={() => persist(acceptAllConsent().categories)}
            >
              {acceptLabel}
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 min-w-[8.5rem] flex-1 items-center justify-center rounded-full border border-navy-text bg-navy-text px-5 font-sans text-sm font-semibold text-white transition hover:bg-navy-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon sm:flex-none"
              onClick={() => persist(rejectNonEssentialConsent().categories)}
            >
              {declineLabel}
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center rounded-full px-3 font-sans text-sm font-medium text-turquoise-deep underline-offset-2 transition hover:text-neon hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon"
              onClick={() => {
                setDraft(consent?.categories ?? DEFAULT_CONSENT);
                setManageOpen(true);
              }}
            >
              {text(copy?.manageLabel, "Manage preferences")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function PreferenceRow({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (value: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 font-sans text-sm">
      <input
        type="checkbox"
        className="mt-1 h-4 w-4 accent-turquoise"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span>
        <span className="font-medium text-navy-text">{label}</span>
        <span className="mt-0.5 block text-xs text-secondary-text">{description}</span>
      </span>
    </label>
  );
}

/** Dispatch from footer / legal pages to reopen the banner. */
export function openCookiePreferences(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("mirori:open-cookie-preferences"));
  }
}
