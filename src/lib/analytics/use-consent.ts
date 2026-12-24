"use client";

import { useSyncExternalStore } from "react";

import {
  CONSENT_STORAGE_KEY,
  readStoredConsent,
  type StoredConsent,
} from "@/lib/analytics/consent";

let cachedRaw: string | null | undefined;
let cachedConsent: StoredConsent | null = null;

function getClientSnapshot(): StoredConsent | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
  if (raw === cachedRaw) {
    return cachedConsent;
  }
  cachedRaw = raw;
  cachedConsent = readStoredConsent();
  return cachedConsent;
}

function subscribe(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => undefined;

  function handle() {
    // Invalidate cache so the next getSnapshot re-reads storage.
    cachedRaw = undefined;
    onStoreChange();
  }

  window.addEventListener("mirori:consent-changed", handle);
  window.addEventListener("storage", handle);
  return () => {
    window.removeEventListener("mirori:consent-changed", handle);
    window.removeEventListener("storage", handle);
  };
}

function getServerSnapshot(): StoredConsent | null {
  return null;
}

export function useStoredConsent(): StoredConsent | null {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

function getHydratedSnapshot(): boolean {
  return true;
}

function getHydratedServerSnapshot(): boolean {
  return false;
}

export function useConsentHydrated(): boolean {
  return useSyncExternalStore(subscribe, getHydratedSnapshot, getHydratedServerSnapshot);
}

export { CONSENT_STORAGE_KEY };
