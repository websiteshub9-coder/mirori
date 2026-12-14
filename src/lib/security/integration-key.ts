import { extractBearerToken, isValidApiKey } from "@/lib/security/api-key";

/**
 * Integration API key for POST /api/integrations/enquiries.
 * Prefers MIRORI_INTEGRATION_API_KEY; falls back to legacy ENQUIRY_API_KEY.
 */
export function getIntegrationApiKey(): string | undefined {
  return (
    process.env.MIRORI_INTEGRATION_API_KEY?.trim() ||
    process.env.ENQUIRY_API_KEY?.trim() ||
    undefined
  );
}

export function isIntegrationApiKeyConfigured(): boolean {
  return Boolean(getIntegrationApiKey());
}

export function authenticateIntegrationRequest(
  authorizationHeader: string | null,
): boolean {
  const expected = getIntegrationApiKey();
  const provided = extractBearerToken(authorizationHeader);
  return isValidApiKey(provided, expected);
}
