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
export function enquiryFingerprint(enquiry: Pick<
  EnquiryInput,
  "email" | "message" | "serviceInterest" | "eventDate" | "equipmentSlug" | "name"
>): string {
  const raw = [
    enquiry.email,
    enquiry.name,
    enquiry.message,
    enquiry.serviceInterest || "",
    enquiry.eventDate || "",
    enquiry.equipmentSlug || "",
  ]
    .join("|")
    .trim()
    .toLowerCase();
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

export function __resetEnquiryDedupeForTests() {
  store.clear();
}
