"use client";

import { openCookiePreferences } from "@/components/consent/cookie-consent-banner";

type Props = {
  label?: string;
  className?: string;
};

export function CookiePreferencesButton({
  label = "Cookie preferences",
  className,
}: Props) {
  return (
    <button type="button" className={className} onClick={() => openCookiePreferences()}>
      {label}
    </button>
  );
}
