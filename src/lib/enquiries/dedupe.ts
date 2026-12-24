import { createHash } from "node:crypto";

import type { EnquiryInput } from "@/lib/validation/enquiry";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ENTRIES = 500;

export type RecentEnquiry = {
  reference: string;
  acknowledgementSent: boolean;
  expires: number;
};

const store = new Map<string, RecentEnquiry>();

function prune(now: number) {
  for (const [key, entry] of store) {
    if (entry.expires <= now) store.delete(key);
  }
  if (store.size <= MAX_ENTRIES) return;
  const oldest = [...store.entries()].sort((a, b) => a[1].expires - b[1].expires);
  for (const [key] of oldest.slice(0, store.size - MAX_ENTRIES)) store.delete(key);
}

/** Stable fingerprint of the enquiry content. Not reversible and not logged. */
export function enquiryFingerprint(enquiry: EnquiryInput): string {
  // Every field a visitor can correct counts: a resend with a fixed phone number is a new enquiry.
  const raw = JSON.stringify([
    enquiry.email,
    enquiry.name,
    enquiry.phone,
    enquiry.message,
    enquiry.serviceInterest,
    enquiry.eventDate,
    enquiry.eventType,
    enquiry.eventLocation,
    enquiry.venueName,
    enquiry.guestCount,
    enquiry.hireDuration,
    enquiry.budgetRange,
    enquiry.discoverySource,
    enquiry.equipmentSlug,
  ]).toLowerCase();
  return createHash("sha256").update(raw).digest("hex");
}

export function findRecentEnquiry(fingerprint: string, now = Date.now()): RecentEnquiry | null {
  prune(now);
  const entry = store.get(fingerprint);
  if (!entry || entry.expires <= now) return null;
  return entry;
}

export function rememberEnquiry(
  fingerprint: string,
  entry: Omit<RecentEnquiry, "expires">,
  now = Date.now(),
) {
  prune(now);
  store.set(fingerprint, { ...entry, expires: now + WINDOW_MS });
}

const inFlight = new Map<string, Promise<unknown>>();

/**
 * Runs one delivery per fingerprint at a time. Identical requests that arrive while the
 * first is still sending share its result. Per server instance only, like the store above.
 */
export async function shareInFlight<T>(
  fingerprint: string,
  run: () => Promise<T>,
): Promise<{ result: T; shared: boolean }> {
  const existing = inFlight.get(fingerprint) as Promise<T> | undefined;
  if (existing) return { result: await existing, shared: true };
  const pending = run();
  inFlight.set(fingerprint, pending);
  try {
    return { result: await pending, shared: false };
  } finally {
    inFlight.delete(fingerprint);
  }
}

export function __resetEnquiryDedupeForTests() {
  inFlight.clear();
  store.clear();
}
