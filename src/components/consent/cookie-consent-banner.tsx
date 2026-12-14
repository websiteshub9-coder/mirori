"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";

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
};

type Props = {
  copy?: CookieConsentCopy | null;
};

export function CookieConsentBanner({ copy }: Props) {
  const titleId = useId();
  const consent = useStoredConsent();
  const hydrated = useConsentHydrated();
  const [manageOpen, setManageOpen] = useState(false);
  const [draft, setDraft] = useState<ConsentCategories>(DEFAULT_CONSENT);

  const enabled = copy?.enabled !== false;

  useEffect(() => {
    function onOpenPreferences() {
      setDraft(readStoredConsent()?.categories ?? DEFAULT_CONSENT);
      setManageOpen(true);
    }
    window.addEventListener("mirori:open-cookie-preferences", onOpenPreferences);
    return () => {
      window.removeEventListener("mirori:open-cookie-preferences", onOpenPreferences);
    };
  }, []);

  if (!enabled || !hydrated) return null;

  const showBanner = !consent || manageOpen;
  if (!showBanner) return null;

  const title = copy?.title?.trim() || "Cookies & privacy";
  const message =
    copy?.message?.trim() ||
    "We use necessary cookies to run the site. Optional analytics cookies help us improve Mirori — only with your consent.";
  const acceptLabel = copy?.acceptLabel?.trim() || "Accept all";
  const declineLabel = copy?.declineLabel?.trim() || "Reject non-essential";

  function persist(next: ConsentCategories) {
    writeStoredConsent(next);
    setDraft(next);
    setManageOpen(false);
  }

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="mx-auto max-w-3xl rounded-[1.1rem] border border-white/20 bg-navy-text p-5 text-white shadow-[0_20px_60px_rgba(16,38,75,0.35)] sm:p-6">
        <h2 id={titleId} className="font-serif text-xl text-white sm:text-2xl">
          {title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-white/85">{message}</p>
        <p className="mt-2 text-xs text-white/70">
          Read our{" "}
          <Link className="text-turquoise underline-offset-2 hover:underline" href={proposedRoutes.cookies}>
            cookie policy
          </Link>
          . This banner alone is not legal advice — final policy wording needs client approval.
        </p>

        {manageOpen ? (
          <div className="mt-5 space-y-3 rounded-lg bg-white/10 p-4">
            <PreferenceRow
              label="Necessary"
              description="Required for security, form delivery, and basic site function."
              checked
              disabled
            />
            <PreferenceRow
              label="Analytics"
              description="Anonymous usage measurement (GA4) after you opt in."
              checked={draft.analytics}
              onChange={(analytics) => setDraft((prev) => ({ ...prev, analytics }))}
            />
            <PreferenceRow
              label="Marketing"
              description="Optional marketing tags — currently unused unless enabled later."
              checked={draft.marketing}
              onChange={(marketing) => setDraft((prev) => ({ ...prev, marketing }))}
            />
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-full bg-cta-gradient px-5 text-sm font-semibold text-white"
                onClick={() => persist(draft)}
              >
                Save preferences
              </button>
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-full border border-white/30 px-5 text-sm text-white hover:border-white"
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
              className="inline-flex h-10 items-center rounded-full bg-cta-gradient px-5 text-sm font-semibold text-white"
              onClick={() => persist(acceptAllConsent().categories)}
            >
              {acceptLabel}
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center rounded-full border border-white/30 px-5 text-sm text-white hover:border-white"
              onClick={() => persist(rejectNonEssentialConsent().categories)}
            >
              {declineLabel}
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center rounded-full px-3 text-sm text-turquoise underline-offset-2 hover:underline"
              onClick={() => {
                setDraft(consent?.categories ?? DEFAULT_CONSENT);
                setManageOpen(true);
              }}
            >
              Manage preferences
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
    <label className="flex items-start gap-3 text-sm">
      <input
        type="checkbox"
        className="mt-1 h-4 w-4 accent-turquoise"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span>
        <span className="font-medium text-white">{label}</span>
        <span className="mt-0.5 block text-xs text-white/70">{description}</span>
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
