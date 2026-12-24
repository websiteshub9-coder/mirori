"use client";

import { openCookiePreferences } from "@/components/consent/cookie-consent-banner";
import { acceptAllConsent, rejectNonEssentialConsent } from "@/lib/analytics/consent";
import { useConsentHydrated, useStoredConsent } from "@/lib/analytics/use-consent";

const button =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-navy-text/25 bg-white px-5 font-sans text-sm font-semibold text-navy-text transition-colors hover:border-champagne-deep hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon";

/** Shows the visitor's present choice and lets them change it inside the Cookie Policy. */
export function CookieChoices() {
  const consent = useStoredConsent();
  const hydrated = useConsentHydrated();
  const { analytics = false, marketing = false } = consent?.categories ?? {};

  const rows = [
    ["Necessary", "Always on"],
    ["Analytics", analytics ? "On" : "Off"],
    ["Marketing", marketing ? "On" : "Off"],
  ] as const;

  return (
    <div className="rounded-2xl border border-cream-line bg-white/80 p-5 shadow-[0_14px_36px_rgba(16,38,75,0.06)] sm:p-6">
      <p className="font-sans text-sm font-semibold text-navy-text" role="status">
        {!hydrated || !consent
          ? "You have not chosen yet, so optional cookies are off."
          : `Your choice, saved on ${new Date(consent.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}:`}
      </p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {rows.map(([name, state]) => (
          <div key={name} className="rounded-xl bg-cream px-4 py-3">
            <dt className="font-sans text-xs text-secondary-text">{name}</dt>
            <dd className="mt-0.5 font-sans text-base font-semibold text-navy-text">{state}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className={button} onClick={() => acceptAllConsent()}>
          Accept all
        </button>
        <button type="button" className={button} onClick={() => rejectNonEssentialConsent()}>
          Reject optional
        </button>
        <button type="button" className={button} onClick={() => openCookiePreferences()}>
          Choose
        </button>
      </div>
    </div>
  );
}
