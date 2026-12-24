import { createHash, timingSafeEqual } from "node:crypto";

import { extractBearerToken } from "@/lib/security/api-key";

/** Shorter keys can be guessed, so they are treated as not configured. */
const MIN_KEY_LENGTH = 32;

/**
 * Keys accepted by POST /api/integrations/enquiries. To rotate without downtime, move the
 * current key to MIRORI_INTEGRATION_API_KEY_PREVIOUS, set the new one, update the
 * integration, then remove the previous key.
 */
function getIntegrationApiKeys(): string[] {
  const current = process.env.MIRORI_INTEGRATION_API_KEY ?? process.env.ENQUIRY_API_KEY;
  return [current, process.env.MIRORI_INTEGRATION_API_KEY_PREVIOUS]
    .map((key) => key?.trim() ?? "")
    .filter((key) => key.length >= MIN_KEY_LENGTH);
}

export function isIntegrationApiKeyConfigured(): boolean {
  return getIntegrationApiKeys().length > 0;
}

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Compares fixed-length digests, so neither the time taken nor an error reveals the key. */
export function authenticateIntegrationRequest(authorizationHeader: string | null): boolean {
  const provided = extractBearerToken(authorizationHeader);
  if (!provided) return false;
  const actual = digest(provided);
  let valid = false;
  for (const key of getIntegrationApiKeys()) {
    if (timingSafeEqual(actual, digest(key))) valid = true;
  }
  return valid;
}
