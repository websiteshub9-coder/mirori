export const CONSENT_STORAGE_KEY = "mirori_cookie_consent_v1";
export const CONSENT_VERSION = 1;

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
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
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
