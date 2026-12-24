export const CONSENT_STORAGE_KEY = "mirori_cookie_consent_v1";
/**
 * Raise this only when the cookies themselves change, so visitors are asked again.
 * Editing the banner's wording in Sanity must never reset anyone's choice.
 */
export const CONSENT_VERSION = 1;
/** Visitors are asked again after a year. */
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export type ConsentCategories = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
};

export type StoredConsent = {
  version: number;
  updatedAt: string;
  categories: ConsentCategories;
};

export const DEFAULT_CONSENT: ConsentCategories = {
  necessary: true,
  analytics: false,
  marketing: false,
};

export function readStoredConsent(): StoredConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredConsent;
    if (parsed.version !== CONSENT_VERSION) return null;
    if (!parsed.categories || parsed.categories.necessary !== true) return null;
    const age = Date.now() - Date.parse(parsed.updatedAt);
    if (!(age < MAX_AGE_MS)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeStoredConsent(categories: ConsentCategories): StoredConsent {
  const payload: StoredConsent = {
    version: CONSENT_VERSION,
    updatedAt: new Date().toISOString(),
    categories: {
      necessary: true,
      analytics: Boolean(categories.analytics),
      marketing: Boolean(categories.marketing),
    },
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage is blocked. Nothing is remembered, so optional tracking stays off.
    }
    window.dispatchEvent(new CustomEvent("mirori:consent-changed", { detail: payload }));
  }
  return payload;
}

export function acceptAllConsent(): StoredConsent {
  return writeStoredConsent({ necessary: true, analytics: true, marketing: true });
}

export function rejectNonEssentialConsent(): StoredConsent {
  return writeStoredConsent({ necessary: true, analytics: false, marketing: false });
}
