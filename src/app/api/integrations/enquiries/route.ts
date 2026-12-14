import type { NextRequest } from "next/server";

import { jsonError } from "@/lib/api/responses";
import { handleEnquiryRequest } from "@/lib/enquiries/handle-enquiry-request";
import {
  authenticateIntegrationRequest,
  isIntegrationApiKeyConfigured,
} from "@/lib/security/integration-key";

/**
 * Authenticated external enquiry API for approved integrations.
 * Requires Authorization: Bearer <MIRORI_INTEGRATION_API_KEY>
 */
export async function POST(request: NextRequest) {
  if (!isIntegrationApiKeyConfigured()) {
    return jsonError(
      503,
      "integration_not_configured",
      "External enquiry API is not configured.",
    );
  }

  if (!authenticateIntegrationRequest(request.headers.get("authorization"))) {
    return jsonError(401, "unauthorized", "Valid API key required.");
  }

  return handleEnquiryRequest(request, {
    requireTurnstile: false,
    rateLimitPrefix: "enquiry:api",
    defaultSource: "api",
    rateLimit: 30,
    rateWindowMs: 15 * 60 * 1000,
  });
}
