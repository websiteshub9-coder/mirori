import type { SiteSettingsContent } from "@/types/content";

export type ContactLinks = {
  email: string | null;
  phoneDisplay: string | null;
  phoneTelHref: string | null;
  whatsappNumber: string | null;
  whatsappHref: string | null;
  whatsappDefaultMessage: string | null;
};

/** Digits-only international number for wa.me (leading + stripped). */
export function normalizeWhatsAppNumber(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  return digits;
}

export function buildWhatsAppHref(
  numberOrUrl: string,
  prefilledMessage?: string | null,
): string | null {
  const trimmed = numberOrUrl.trim();
  if (!trimmed) return null;

  let base: string;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const url = new URL(trimmed);
      if (!url.hostname.includes("wa.me") && !url.hostname.includes("whatsapp.com")) {
        return null;
      }
      base = `${url.origin}${url.pathname}`;
    } catch {
      return null;
    }
  } else {
    const digits = normalizeWhatsAppNumber(trimmed);
    if (!digits) return null;
    base = `https://wa.me/${digits}`;
  }

  const message = prefilledMessage?.trim();
  if (message) {
    return `${base}?text=${encodeURIComponent(message)}`;
  }
  return base;
}

export function buildTelHref(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, "");
  if (cleaned.replace(/\D/g, "").length < 7) return null;
  return `tel:${cleaned}`;
}

/**
 * Central contact link accessor — prefer Sanity site settings; never invent numbers.
 */
export function resolveContactLinks(
  siteSettings: SiteSettingsContent | null | undefined,
): ContactLinks {
  const email = siteSettings?.contactEmail?.trim() || null;
  const phoneDisplay = siteSettings?.contactPhone?.trim() || null;
  const phoneTelHref = phoneDisplay ? buildTelHref(phoneDisplay) : null;

  const defaultMessage = siteSettings?.whatsappDefaultMessage?.trim() || null;

  const rawWhatsApp =
    siteSettings?.whatsappUrl?.trim() ||
    siteSettings?.whatsappNumber?.trim() ||
    null;

  const whatsappNumber = siteSettings?.whatsappNumber
    ? normalizeWhatsAppNumber(siteSettings.whatsappNumber)
    : rawWhatsApp && !rawWhatsApp.startsWith("http")
      ? normalizeWhatsAppNumber(rawWhatsApp)
      : null;

  const whatsappHref = rawWhatsApp
    ? buildWhatsAppHref(rawWhatsApp, defaultMessage)
    : null;

  return {
    email,
    phoneDisplay,
    phoneTelHref,
    whatsappNumber,
    whatsappHref,
    whatsappDefaultMessage: defaultMessage,
  };
}
