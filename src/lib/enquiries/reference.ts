import { randomBytes } from "node:crypto";

/**
 * Generate a human-readable enquiry reference, e.g. MIR-20260313-A3F9C2.
 * Not a secret — safe to show to customers and include in emails.
 */
export function createEnquiryReference(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(3).toString("hex").toUpperCase();
  return `MIR-${y}${m}${d}-${suffix}`;
}
